import { Student } from '../types';

// Listes de données pour génération réaliste
const firstNames = [
  "Mohamed", "Amine", "Youssef", "Sara", "Hajar", "Mehdi", "Fatima", "Omar", "Kenza", "Rania",
  "Anass", "Salma", "Ayoub", "Zineb", "Hamza", "Marwa", "Walid", "Noura", "Sofia", "Bilal",
  "Karim", "Imane", "Hassan", "Ghita", "Oussama", "Meryem", "Nabil", "Aya", "Yassine", "Chaimae",
  "Ismail", "Houda", "Adnane", "Soukaina", "Brahim", "Kaoutar", "Reda", "Lamia", "Tarik", "Asmaa",
  "Khalid", "Hasna", "Driss", "Ilham", "Samir", "Nadia", "Faysal", "Sanae", "Hicham", "Loubna"
];

const lastNames = [
  "Benali", "Alami", "Tazi", "Berrada", "Idrissi", "Mansouri", "Fassi", "Chaoui", "Saadi", "Jebbar",
  "Amrani", "Ouazzani", "Toumi", "Djaballah", "Belkacem", "Fekir", "Moussaoui", "Rahmouni", "Kabbaj", "Bennani",
  "Naciri", "Chraibi", "El Fassi", "Bouzid", "Hamdi", "Ghazouani", "Talbi", "Daoudi", "Hassar", "Kadiri",
  "Benjelloun", "Lazrak", "Sefrioui", "Zouhair", "Mekouar", "Filali", "Tahiri", "Raik", "Ziani", "Qadiri"
];

const generateStudents = (count: number): Student[] => {
  const students: Student[] = [];
  
  for (let i = 0; i < count; i++) {
    const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
    const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
    const groupChar = i < 50 ? 'A' : 'B';
    const groupNum = (i % 4) + 1;
    
    // Formatage professionnel des IDs
    const id = (i + 1).toString();
    const matricule = `E${new Date().getFullYear()}${(i + 1).toString().padStart(4, '0')}`;
    const examCode = `EX-${(i + 100).toString().padStart(3, '0')}-${String.fromCharCode(65 + (i % 26))}`;

    students.push({
      id: id,
      firstName: fn,
      lastName: ln.toUpperCase(), // Convention administrative
      studentId: matricule,
      group: `${groupChar}${groupNum}`,
      examCode: examCode
    });
  }
  return students.sort((a, b) => a.lastName.localeCompare(b.lastName));
};

// Génération de 100 étudiants fixes pour la démo
export const MOCK_STUDENTS: Student[] = generateStudents(100);

export const findStudentByCode = (code: string): Student | undefined => {
  if (!code) return undefined;
  // Recherche insensible à la casse et tolérante aux espaces
  const cleanCode = code.trim().toLowerCase();
  return MOCK_STUDENTS.find(s => s.examCode.toLowerCase() === cleanCode);
};

export const getAllStudents = (): Student[] => MOCK_STUDENTS;