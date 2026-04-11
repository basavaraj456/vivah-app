// src/saveProfile.js
//import { db } from "./firebase";
import { auth, db } from "./Firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

// Call this after the user completes the onboarding form
export async function saveProfile(uid, formData) {
  try {
    const userRef = doc(db, "users", uid);
    await setDoc(userRef, {
      uid,
      // Basic
      name: formData.name || "",
      dob: formData.dob || "",
      gender: formData.gender || "",
      maritalStatus: formData.maritalStatus || "",
      about: formData.about || "",
      phone: formData.phone || "",
      // Appearance
      height: formData.height || "",
      bodyType: formData.bodyType || "",
      complexion: formData.complexion || "",
      diet: formData.diet || "",
      smoking: formData.smoking || "",
      drinking: formData.drinking || "",
      // Education
      education: formData.education || "",
      college: formData.college || "",
      profession: formData.profession || "",
      company: formData.company || "",
      income: formData.income || "",
      city: formData.city || "",
      state: formData.state || "",
      // Religion
      religion: formData.religion || "",
      caste: formData.caste || "",
      subCaste: formData.subCaste || "",
      motherTongue: formData.motherTongue || "",
      country: formData.country || "",
      // Family
      familyType: formData.familyType || "",
      familyStatus: formData.familyStatus || "",
      fatherOcc: formData.fatherOcc || "",
      motherOcc: formData.motherOcc || "",
      brothers: formData.brothers || "",
      sisters: formData.sisters || "",
      familyCity: formData.familyCity || "",
      // Horoscope
      rashi: formData.rashi || "",
      nakshatra: formData.nakshatra || "",
      gothra: formData.gothra || "",
      manglik: formData.manglik || "",
      birthTime: formData.birthTime || "",
      birthPlace: formData.birthPlace || "",
      // Partner Preferences
      prefAgeMin: formData.prefAgeMin || 22,
      prefAgeMax: formData.prefAgeMax || 32,
      prefHeightMin: formData.prefHeightMin || "",
      prefHeightMax: formData.prefHeightMax || "",
      prefReligion: formData.prefReligion || [],
      prefEducation: formData.prefEducation || [],
      prefLocation: formData.prefLocation || [],
      prefMarital: formData.prefMarital || [],
      prefManglik: formData.prefManglik || "",
      // Meta
      profileComplete: true,
      updatedAt: serverTimestamp(),
    }, { merge: true });

    console.log("Profile saved successfully!");
    return { success: true };
  } catch (error) {
    console.error("Error saving profile:", error);
    return { success: false, error };
  }
}

// Load all profiles for matching (excluding current user)
export async function loadProfiles(currentUid) {
  try {
    const { collection, getDocs, query, where } = await import("firebase/firestore");
    const q = query(
      collection(db, "users"),
      where("profileComplete", "==", true),
      where("uid", "!=", currentUid)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => d.data());
  } catch (error) {
    console.error("Error loading profiles:", error);
    return [];
  }
}