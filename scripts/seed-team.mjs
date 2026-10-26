import { MongoClient } from 'mongodb';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) { console.error('❌  MONGODB_URI not found'); process.exit(1); }

const teamMembers = [
  { id: 'rajat-arora', name: 'Rajat Arora', role: 'Founder', photo: 'https://medvr.education/wp-content/uploads/2021/08/Rajat-profile-300.jpg', bio: `Rajat Arora is a dynamic and notable figure in the realm of immersive technology and its revolutionary applications in education and training. With over a decade of experience, he has implemented state-of-the-art learning solutions that have transformed the world of online learning. He founded Elearning Design Center (ELDC), a digital training studio specializing in highly engaging experiences, and MedVR Education, an XR platform dedicated to quality healthcare training.`, order: 1, active: true },
  { id: 'ali-hafiz', name: 'Dr. Ali Hafiz', role: 'MD, Program Advisor', photo: 'https://medvr.education/wp-content/uploads/2021/11/ali-Hafiz.jpg', bio: `Dr. Ali Hafiz is a Pulmonary/Critical Care physician with special expertise in advanced medical simulation. He completed his M.D. from Ross University School of Medicine and fellowship training in Pulmonary and Critical Care Medicine at NYU Grossman School of Medicine, where he remains on faculty as Adjunct Instructor in Medicine.`, order: 2, active: true },
  { id: 'christian-grant', name: 'Christian Grant', role: 'BS, NRP, FP-C, Program Advisor', photo: 'https://medvr.education/wp-content/uploads/2024/05/Christian-Grant.jpg', bio: `Christian Grant is a critical care flight paramedic working in the Greater Boston area since 2010. He is currently a Master's student in Harvard Medical School's Healthcare Quality and Safety Program and holds the position of CQI Officer at Professional Ambulance in Cambridge, MA.`, order: 3, active: true },
  { id: 'andrew-eyre', name: 'Dr. Andrew J. Eyre', role: 'MD, MS, Program Advisor', photo: 'https://medvr.education/wp-content/uploads/2023/09/Andrew-Eyre-Headshot.jpg', bio: `Dr. Andrew Eyre serves as the Medical Director for the STRATUS Center for Medical Simulation at Brigham and Women's Hospital in Boston, where he is also a practicing emergency medicine physician. He completed a fellowship in medical simulation and earned a master's degree in Health Professions Education from the MGH Institute of Health Professions.`, order: 4, active: true },
  { id: 'matthew-difrancesco', name: 'Dr. Matthew DiFrancesco', role: 'MD, Program Advisor', photo: 'https://medvr.education/wp-content/uploads/2024/09/DiFrancesco-Headshot.jpg', bio: `Dr. Matthew DiFrancesco works as a Hospitalist at Brigham and Women's Hospital and serves as the Faculty Lead for Medical Simulation for the Internal Medicine Residency. He completed residency training at Massachusetts General Hospital where he served as a Simulation Chief Resident.`, order: 5, active: true },
  { id: 'michael-zychowicz', name: 'Dr. Michael E. Zychowicz', role: 'DNP, ANP, ONP, FAAN, FAANP, Program Advisor', photo: 'https://medvr.education/wp-content/uploads/2022/04/MZ-300.jpg', bio: `Dr. Michael E. Zychowicz is a Professor at Duke University School of Nursing where he provides leadership for the Orthopedic NP Specialty and is Co-Director for the Duke - VA Primary Care NP Residency. He has a deep interest in the application of virtual reality to teach psycho-motor skills to distance-based health professional students.`, order: 6, active: true },
  { id: 'martin-kuuskne', name: 'Dr. Martin Kuuskne', role: 'BHSc., M.D., FRCPC, Program Advisor', photo: 'https://medvr.education/wp-content/uploads/2022/12/martin-kuuskne.jpg', bio: `Dr. Martin Kuuskne is an Emergency Physician for the William Osler Health System in Ontario, Canada. He completed his medical degree at McMaster University and Emergency Medicine specialty training at McGill University. He co-founded EMSimCases.com, the largest online repository of peer-reviewed resuscitation simulation cases.`, order: 7, active: true },
  { id: 'terri-millerd', name: 'Terri Millerd', role: 'BSN, RN, CCDS, MLT (ASCP), Clinical Educator', photo: 'https://medvr.education/wp-content/uploads/2021/08/Terri-Millerd-1.jpg', bio: `Terri Millerd is a Clinical Education Specialist with MedVR Education who lends her professional expertise in nursing and medical laboratory technology to make VR simulation training modules as realistic as possible. Terri has been a registered nurse for 17 years and a medical laboratory technician for 10 years.`, order: 8, active: true },
  { id: 'ray-sheehan', name: 'Ray Sheehan', role: 'Program Advisor, EVS', photo: 'https://medvr.education/wp-content/uploads/2023/02/Ray.jpg', bio: `With 40+ years of experience in acute and non-acute care environmental services, Ray sees virtual reality training for EVS technicians as the future of training. He holds certifications as an Association of Healthcare Environmentalists trainer for multiple specialties.`, order: 9, active: true },
  { id: 'laurie-burns', name: 'Laurie M. Burns', role: 'MSN, RN, CNOR, RNFA', photo: 'https://medvr.education/wp-content/uploads/2021/12/Laurie-M-300.jpg', bio: `Laurie M. Burns is the Perioperative Clinical Education Specialist with MedVR Education, sharing professional clinical expertise in the Operating Room as a nurse and First Assistant. Laurie has been a registered nurse for 34 years of which 32 years have been in Surgical Services.`, order: 10, active: true },
  { id: 'elizabeth-finetry', name: 'Elizabeth Finetry', role: 'RN, BSN', photo: 'https://medvr.education/wp-content/uploads/2021/08/Elizabeth-e1639467164766.jpg', bio: `Elizabeth Finerty has been in the nursing domain for the past 23 years, currently working as a Clinical Nurse Specialist for MedVR Education. Her experience ranges from Neonatal Intensive Care at Vanderbilt University Hospital to Pediatric Emergency Department Care at Norton Children's Hospital.`, order: 11, active: true },
  { id: 'nick-yackovich', name: 'Dr. Nick S. Yackovich', role: 'PhD, MSW, MPA, Program Advisor', photo: 'https://medvr.education/wp-content/uploads/2023/01/Dr-Nick.png', bio: `Dr. Nick S. Yackovich is a licensed Psychologist in Wisconsin with more than 25 years of experience as a licensed mental health provider working with forensic populations. His specialty areas include treatment and evaluation with sexual offenders, substance use disorders, aggression and violence, and general psychological distress.`, order: 12, active: true },
  { id: 'david-foster', name: 'David Foster', role: 'Simulation Lab Coordinator', photo: 'https://medvr.education/wp-content/uploads/2025/08/image-scaled.png', bio: `David Foster is a neonatal nurse and clinical nurse educator with over 15 years of nursing experience in high-acuity neonatal environments. He holds a Master of Science in Nursing Informatics from Walden University and is nationally certified in neonatal intensive care (RNC-NIC). Recognized with a Daisy Award for compassionate clinical practice.`, order: 13, active: true },
];

async function seed() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    console.log('✅  Connected to MongoDB');

    const db = client.db('medvr_education_web');
    const collection = db.collection('teamMembers');

    let inserted = 0, updated = 0;
    for (const member of teamMembers) {
      const result = await collection.updateOne(
        { id: member.id },
        { $set: { ...member, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
        { upsert: true }
      );
      if (result.upsertedCount > 0) inserted++;
      else updated++;
    }

    await collection.createIndex({ id: 1 }, { unique: true });
    await collection.createIndex({ order: 1 });

    console.log(`✅  Team seeded: ${inserted} inserted, ${updated} updated`);
    console.log(`   Total members: ${await collection.countDocuments()}`);
  } catch (err) {
    console.error('❌  Seed failed:', err);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();