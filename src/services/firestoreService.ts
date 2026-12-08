import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_AGENTS, INITIAL_PROPERTIES } from '../data/initialPortfolio';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Agent,
  AvailabilityStatus,
  Enquiry,
  EnquiryStatus,
  Property,
  PropertySubmission,
  SubmissionStatus,
} from '../types/realEstate';
import { createDocumentId, slugify } from '../utils/formatters';

export const BOOTSTRAP_ADMIN_EMAIL = 'calebmoegi@gmail.com';

export async function checkIsAdmin(uid: string | undefined, email: string | null | undefined, emailVerified: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPropertiesFromFirestore(): Promise<Property[]> {
  const path = 'properties';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Property, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAgentsFromFirestore(): Promise<Agent[]> {
  const path = 'agents';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Agent, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedInitialPortfolioToFirestore(adminUid: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const agent of INITIAL_AGENTS) {
      const ref = doc(db, 'agents', agent.id);
      batch.set(ref, {
        name: agent.name,
        role: agent.role,
        specialty: agent.specialty,
        bio: agent.bio,
        phone: agent.phone,
        whatsapp: agent.whatsapp,
        email: agent.email,
        officeLocation: agent.officeLocation,
        earbLicense: agent.earbLicense,
        photoUrl: agent.photoUrl,
        active: agent.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const prop of INITIAL_PROPERTIES) {
      const ref = doc(db, 'properties', prop.id);
      batch.set(ref, {
        title: prop.title.slice(0, 140),
        slug: slugify(prop.slug || prop.title),
        category: prop.category,
        propertyType: prop.propertyType,
        availability: prop.availability,
        priceKes: Number(prop.priceKes),
        pricePeriod: prop.pricePeriod,
        county: prop.county,
        neighborhood: prop.neighborhood,
        address: prop.address,
        lat: Number(prop.lat),
        lng: Number(prop.lng),
        bedrooms: Number(prop.bedrooms),
        bathrooms: Number(prop.bathrooms),
        areaSqm: Number(prop.areaSqm),
        landSizeAcres: Number(prop.landSizeAcres || 0),
        description: prop.description.slice(0, 4000),
        interiorDetails: (prop.interiorDetails || '').slice(0, 1500),
        features: prop.features.slice(0, 20),
        images: prop.images.slice(0, 6),
        agentId: prop.agentId,
        featured: Boolean(prop.featured),
        referenceCode: prop.referenceCode,
        ownerUid: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'properties');
  }
}

export async function savePropertyToFirestore(
  property: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'ownerUid'> & { id?: string },
  adminUid: string,
  isNew: boolean
): Promise<string> {
  const id = property.id && !isNew ? property.id : createDocumentId('prop');
  const path = `properties/${id}`;
  const cleanTitle = property.title.trim().slice(0, 140);
  const cleanPayload = {
    title: cleanTitle,
    slug: slugify(property.slug || cleanTitle),
    category: property.category,
    propertyType: property.propertyType,
    availability: property.availability,
    priceKes: Math.max(1, Number(property.priceKes)),
    pricePeriod: property.category === 'rent' ? 'month' : 'total',
    county: property.county.trim().slice(0, 60),
    neighborhood: property.neighborhood.trim().slice(0, 80),
    address: property.address.trim().slice(0, 200),
    lat: Number(property.lat),
    lng: Number(property.lng),
    bedrooms: Math.min(30, Math.max(0, Number(property.bedrooms))),
    bathrooms: Math.min(30, Math.max(0, Number(property.bathrooms))),
    areaSqm: Math.max(1, Number(property.areaSqm)),
    landSizeAcres: Math.max(0, Number(property.landSizeAcres || 0)),
    description: property.description.trim().slice(0, 4000),
    interiorDetails: (property.interiorDetails || '').trim().slice(0, 1500),
    features: property.features
      .map((f) => f.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 20),
    images: property.images.slice(0, 6),
    agentId: property.agentId,
    featured: Boolean(property.featured),
    referenceCode: property.referenceCode.trim().slice(0, 40) || `AS-KE-${id.slice(-4).toUpperCase()}`,
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'properties', id), {
        ...cleanPayload,
        ownerUid: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'properties', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function updatePropertyAvailabilityInFirestore(
  propertyId: string,
  availability: AvailabilityStatus
): Promise<void> {
  const path = `properties/${propertyId}`;
  try {
    await updateDoc(doc(db, 'properties', propertyId), {
      availability,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePropertyFromFirestore(propertyId: string): Promise<void> {
  const path = `properties/${propertyId}`;
  try {
    await deleteDoc(doc(db, 'properties', propertyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAgentToFirestore(
  agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  isNew: boolean
): Promise<string> {
  const id = agent.id && !isNew ? agent.id : createDocumentId('agent');
  const path = `agents/${id}`;
  const cleanPayload = {
    name: agent.name.trim().slice(0, 100),
    role: agent.role.trim().slice(0, 100),
    specialty: agent.specialty.trim().slice(0, 150),
    bio: agent.bio.trim().slice(0, 1500),
    phone: agent.phone.trim().slice(0, 30),
    whatsapp: agent.whatsapp.replace(/\D/g, '').slice(0, 20),
    email: agent.email.trim().slice(0, 120),
    officeLocation: agent.officeLocation.trim().slice(0, 100),
    earbLicense: agent.earbLicense.trim().slice(0, 60),
    photoUrl: agent.photoUrl.slice(0, 250000),
    active: Boolean(agent.active),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'agents', id), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'agents', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteAgentFromFirestore(agentId: string): Promise<void> {
  const path = `agents/${agentId}`;
  try {
    await deleteDoc(doc(db, 'agents', agentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createEnquiryInFirestore(input: {
  enquiryType: 'property' | 'general';
  propertyId: string;
  propertyTitle: string;
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  message: string;
}): Promise<string> {
  const id = createDocumentId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      enquiryType: input.enquiryType,
      propertyId: input.propertyId.slice(0, 128),
      propertyTitle: input.propertyTitle.slice(0, 140),
      fullName: input.fullName.trim().slice(0, 100),
      email: input.email.trim().slice(0, 120),
      phone: input.phone.trim().slice(0, 30),
      preferredDate: input.preferredDate.trim().slice(0, 40),
      message: input.message.trim().slice(0, 2000),
      status: 'New',
      assignedAgentId: '',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchEnquiriesFromFirestore(): Promise<Enquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Enquiry, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryInFirestore(
  enquiryId: string,
  updates: { status: EnquiryStatus; assignedAgentId: string; adminNotes: string }
): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status: updates.status,
      assignedAgentId: updates.assignedAgentId.slice(0, 128),
      adminNotes: updates.adminNotes.slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createPropertySubmissionInFirestore(input: {
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  title: string;
  category: 'sale' | 'rent';
  propertyType: 'House' | 'Apartment' | 'Villa' | 'Townhouse' | 'Commercial' | 'Land';
  askingPriceKes: number;
  county: string;
  neighborhood: string;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  description: string;
  titleDeedReady: boolean;
}): Promise<string> {
  const id = createDocumentId('sub');
  const path = `submissions/${id}`;
  try {
    await setDoc(doc(db, 'submissions', id), {
      ownerName: input.ownerName.trim().slice(0, 100),
      ownerEmail: input.ownerEmail.trim().slice(0, 120),
      ownerPhone: input.ownerPhone.trim().slice(0, 30),
      title: input.title.trim().slice(0, 140),
      category: input.category,
      propertyType: input.propertyType,
      askingPriceKes: Math.max(1, Number(input.askingPriceKes)),
      county: input.county.trim().slice(0, 60),
      neighborhood: input.neighborhood.trim().slice(0, 80),
      bedrooms: Math.min(30, Math.max(0, Number(input.bedrooms))),
      bathrooms: Math.min(30, Math.max(0, Number(input.bathrooms))),
      areaSqm: Math.max(1, Number(input.areaSqm)),
      description: input.description.trim().slice(0, 3000),
      titleDeedReady: Boolean(input.titleDeedReady),
      status: 'Pending Review',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSubmissionsFromFirestore(): Promise<PropertySubmission[]> {
  const path = 'submissions';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PropertySubmission, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSubmissionInFirestore(
  submissionId: string,
  updates: { status: SubmissionStatus; adminNotes: string }
): Promise<void> {
  const path = `submissions/${submissionId}`;
  try {
    await updateDoc(doc(db, 'submissions', submissionId), {
      status: updates.status,
      adminNotes: updates.adminNotes.slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
