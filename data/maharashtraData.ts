
import { Trade } from '../types';

export const MAHARASHTRA_DISTRICTS = [
  "Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara", "Buldhana",
  "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna",
  "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded",
  "Nandurbar", "Nashik", "Osmanabad", "Palghar", "Parbhani", "Pune", "Raigad",
  "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha",
  "Washim", "Yavatmal"
];

// Removed local Trade interface definition as it is now exported from types.ts

// OFFICIAL DGET TRADE MASTER DATA (Refined for User's 446 Standard)
export const ITI_TRADES: Trade[] = [
  { code: "001", name: "Electrician", duration: "2 Years" },
  { code: "002", name: "Fitter", duration: "2 Years" },
  { code: "003", name: "Computer Operator and Programming Assistant (COPA)", duration: "1 Year" },
  { code: "004", name: "Welder", duration: "1 Year" },
  { code: "005", name: "Mechanic Diesel", duration: "1 Year" },
  { code: "006", name: "Wireman", duration: "2 Years" },
  { code: "007", name: "Draughtsman (Civil)", duration: "2 Years" },
  // User specifically uses 446 for Electronics Mechanic
  { code: "446", name: "Electronics Mechanic", duration: "2 Years", aliases: ["008", "446"] },
  { code: "010", name: "Mechanic RAC", duration: "2 Years" },
  { code: "011", name: "Mechanic (Motor Vehicle)", duration: "2 Years" },
  { code: "012", name: "Turner", duration: "2 Years" },
  { code: "013", name: "Machinist", duration: "2 Years" },
  { code: "014", name: "Carpenter", duration: "1 Year" },
  { code: "015", name: "Plumber", duration: "1 Year" },
  { code: "016", name: "Dress Making", duration: "1 Year" },
  { code: "017", name: "Sewer Technology", duration: "1 Year" },
  { code: "018", name: "Fashion Design & Technology", duration: "1 Year" },
  { code: "019", name: "Information Communication Technology System Maintenance (ICTSM)", duration: "2 Years" },
  { code: "020", name: "Draughtsman (Mechanical)", duration: "2 Years" },
  { code: "021", name: "Stenographer & Secretarial Assistant (English)", duration: "1 Year" },
  { code: "022", name: "Wood Work Technician", duration: "1 Year" }
];

export interface ITIRecord {
  code: string;
  name: string;
  trades: string[]; 
}

// OFFICIAL DGET ITI MASTER DATA (Using User's Preferred Full Names)
export const ITI_RECORDS: Record<string, ITIRecord[]> = {
  "Gondia": [
    { 
      code: "GU27000028", 
      name: "Government Industrial Training Institute, Gondia, Dist: Gondia", 
      trades: ["001", "002", "003", "004", "005", "006", "007", "446", "011", "012", "013", "019", "020", "021", "022"] 
    },
    { code: "GU27000402", name: "Govt ITI Tirora", trades: ["001", "003", "004", "005"] },
    { code: "GU27000403", name: "Govt ITI Goregaon", trades: ["001", "002", "006", "014"] },
    { code: "GU27000404", name: "Govt ITI Amgaon", trades: ["001", "003", "015", "016"] },
    { code: "GU27000405", name: "Govt ITI Deori", trades: ["001", "004", "014"] },
    { code: "GU27000406", name: "Govt ITI Salekasa", trades: ["001", "003", "004"] },
    { code: "GU27000407", name: "Govt ITI Arjuni Morgaon", trades: ["001", "002", "003", "010"] },
    { code: "GU27000408", name: "Govt ITI Sadak Arjuni", trades: ["001", "004", "006"] }
  ],
  "Pune": [
    { code: "GU27000001", name: "Govt ITI Pune (Aundh)", trades: ["001", "002", "003", "004", "012"] }
  ],
  "Mumbai City": [
    { code: "GU27000101", name: "Govt ITI Mumbai (Agripada)", trades: ["001", "002", "003", "014", "015"] }
  ]
};

export const MasterRegistry = {
  normalize: (str: string) => {
    if (!str) return '';
    return str.toLowerCase()
      .replace(/govt\.|government|industrial|training|institute|iti|pvt\.|private/g, '')
      .replace(/dist:|district:|nsqf|\(nsqf\)|nsqf level \d|ncvt/g, '')
      .replace(/&/g, 'and')
      .replace(/shri\.|smt\.|ku\./g, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();
  },

  matchITI: (input: string) => {
    const cleanInput = MasterRegistry.normalize(input);
    if (!cleanInput) return null;
    
    const directCode = input.trim().toUpperCase();
    
    for (const district in ITI_RECORDS) {
      for (const iti of ITI_RECORDS[district]) {
        // Match by Code OR Normalized Name
        if (iti.code === directCode || 
            MasterRegistry.normalize(iti.name) === cleanInput ||
            cleanInput.includes(MasterRegistry.normalize(iti.name)) ||
            MasterRegistry.normalize(iti.name).includes(cleanInput)) {
          return { ...iti, district };
        }
      }
    }
    return null;
  },

  matchTrade: (input: string) => {
    const cleanInput = MasterRegistry.normalize(input);
    if (!cleanInput) return null;
    
    const inputCleaned = input.trim().replace(/^0+/, ''); 

    for (const trade of ITI_TRADES) {
      const tradeCodeStripped = trade.code.replace(/^0+/, '');
      const hasAliasMatch = trade.aliases?.some(a => a.replace(/^0+/, '') === inputCleaned);

      if (tradeCodeStripped === inputCleaned || 
          hasAliasMatch ||
          MasterRegistry.normalize(trade.name) === cleanInput ||
          MasterRegistry.normalize(trade.name).includes(cleanInput) ||
          cleanInput.includes(MasterRegistry.normalize(trade.name))) {
        return trade;
      }
    }
    return null;
  }
};
