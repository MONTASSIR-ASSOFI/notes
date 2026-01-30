import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import jsPDF from 'jspdf';
import { getAllStudents } from '../services/mockData';
import { Printer, FileDown, ClipboardList } from 'lucide-react';

export const BarcodeGenerator: React.FC = () => {
  const students = getAllStudents();
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({});

  useEffect(() => {
    const generateCodes = async () => {
      const codes: Record<string, string> = {};
      for (const student of students) {
        try {
          const url = await QRCode.toDataURL(student.examCode, { 
            width: 150, 
            margin: 1,
            color: { dark: '#000000', light: '#ffffff' }
          });
          codes[student.id] = url;
        } catch (err) {
          console.error(err);
        }
      }
      setQrCodes(codes);
    };
    generateCodes();
  }, [students]);

  // Génère uniquement les étiquettes (Ancienne fonction conservée si besoin)
  const handleDownloadLabels = () => {
    const doc = new jsPDF();
    const cardWidth = 90;
    const cardHeight = 65;
    const startX = 15;
    const startY = 15;
    const gap = 10;

    students.forEach((student, index) => {
      const itemsPerPage = 8;
      const pageIndex = index % itemsPerPage;
      
      if (index > 0 && pageIndex === 0) {
        doc.addPage();
      }

      const col = pageIndex % 2;
      const row = Math.floor(pageIndex / 2);

      const x = startX + col * (cardWidth + gap);
      const y = startY + row * (cardHeight + gap);

      doc.setDrawColor(200);
      doc.setLineWidth(0.5);
      doc.rect(x, y, cardWidth, cardHeight);

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text(`${student.lastName} ${student.firstName}`, x + cardWidth / 2, y + 10, { align: "center" });

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(`Mat: ${student.studentId} | Grp: ${student.group}`, x + cardWidth / 2, y + 16, { align: "center" });

      const qrUrl = qrCodes[student.id];
      if (qrUrl) {
        doc.addImage(qrUrl, 'PNG', x + (cardWidth - 35) / 2, y + 20, 35, 35);
      }

      doc.setFont("courier", "bold");
      doc.setFontSize(12);
      doc.text(student.examCode, x + cardWidth / 2, y + 60, { align: "center" });
    });

    doc.save('Etiquettes_Seules.pdf');
  };

  // NOUVELLE FONCTION : Feuille d'émargement STYLE OFFICIEL
  const handleDownloadAttendanceSheet = () => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;

    // --- EN-TÊTE STYLE UNIVERSITAIRE ---
    const drawHeader = () => {
        // Textes Centrés
        doc.setTextColor(0);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("UNIVERSITÉ MOHAMMED V", pageWidth / 2, 15, { align: "center" });
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("Faculté des Sciences – Département Informatique", pageWidth / 2, 20, { align: "center" });
        
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("Feuille d'Émargement – Examens", pageWidth / 2, 26, { align: "center" });
        
        // Ligne de séparation
        doc.setLineWidth(0.5);
        doc.setDrawColor(0);
        doc.line(20, 28, pageWidth - 20, 28);

        // Encadré Informations
        doc.setLineWidth(0.2);
        doc.rect(15, 32, pageWidth - 30, 32);
        
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        
        // Colonne Gauche Info
        doc.text("Filière :", 20, 40); doc.setFont("helvetica", "normal"); doc.text("Informatique", 45, 40);
        doc.setFont("helvetica", "bold");
        doc.text("Module :", 20, 48); doc.setFont("helvetica", "normal"); doc.text("Algorithmique Avancée", 45, 48);
        doc.setFont("helvetica", "bold");
        doc.text("Date :", 20, 56); doc.setFont("helvetica", "normal"); doc.text(new Date().toLocaleDateString(), 45, 56);
        
        // Colonne Droite Info
        const col2X = 110;
        doc.setFont("helvetica", "bold");
        doc.text("Semestre :", col2X, 40); doc.setFont("helvetica", "normal"); doc.text("S4", col2X + 25, 40);
        doc.setFont("helvetica", "bold");
        doc.text("Session :", col2X, 48); doc.setFont("helvetica", "normal"); doc.text("Printemps 2026", col2X + 25, 48);
        doc.setFont("helvetica", "bold");
        doc.text("Responsable :", col2X, 56); doc.setFont("helvetica", "normal"); doc.text("Dr. Amrani", col2X + 25, 56);
    };

    drawHeader();

    // --- TABLEAU ---
    let y = 70;
    const startX = 15;
    // Définition des colonnes (Total width ~180mm)
    // N°(10) | Code Etu(30) | Nom Prénom(50) | Signature(45) | CODE A COLLER(45)
    const colW = [10, 30, 50, 45, 45];
    const colX = [
        startX, 
        startX + colW[0], 
        startX + colW[0] + colW[1], 
        startX + colW[0] + colW[1] + colW[2],
        startX + colW[0] + colW[1] + colW[2] + colW[3]
    ];
    
    // Fonction En-tête Tableau
    const drawTableHead = (currentY: number) => {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(0);
        doc.setLineWidth(0.3);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        
        const h = 10;
        // Cases En-tête
        doc.rect(colX[0], currentY, colW[0], h); doc.text("N°", colX[0] + colW[0]/2, currentY + 6, {align: 'center'});
        doc.rect(colX[1], currentY, colW[1], h); doc.text("Code Étudiant", colX[1] + colW[1]/2, currentY + 6, {align: 'center'});
        doc.rect(colX[2], currentY, colW[2], h); doc.text("Nom et Prénom", colX[2] + colW[2]/2, currentY + 6, {align: 'center'});
        doc.rect(colX[3], currentY, colW[3], h); doc.text("Signature", colX[3] + colW[3]/2, currentY + 6, {align: 'center'});
        doc.rect(colX[4], currentY, colW[4], h); doc.text("Code à Coller", colX[4] + colW[4]/2, currentY + 6, {align: 'center'});
    };

    drawTableHead(y);
    y += 10;

    const rowHeight = 25; // Hauteur suffisante pour le QR Code

    students.forEach((student, index) => {
        // Nouvelle page si manque d'espace (en gardant place pour footer)
        if (y + rowHeight > pageHeight - 35) {
            doc.addPage();
            drawHeader(); // Optionnel: répéter l'en-tête ou juste le tableau
            y = 70;
            drawTableHead(y);
            y += 10;
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setLineWidth(0.2);

        // Dessin des cases
        doc.rect(colX[0], y, colW[0], rowHeight); // N°
        doc.rect(colX[1], y, colW[1], rowHeight); // Matricule
        doc.rect(colX[2], y, colW[2], rowHeight); // Nom
        doc.rect(colX[3], y, colW[3], rowHeight); // Signature
        
        // Case spéciale Code à Coller (Pointillés pour découpe)
        doc.setLineDashPattern([1, 1], 0);
        doc.rect(colX[4], y, colW[4], rowHeight);
        doc.setLineDashPattern([], 0); // Reset

        // Contenu Texte
        doc.text((index + 1).toString(), colX[0] + colW[0]/2, y + rowHeight/2, {align: 'center'});
        doc.text(student.studentId, colX[1] + colW[1]/2, y + rowHeight/2, {align: 'center'});
        doc.text(`${student.lastName.toUpperCase()} ${student.firstName}`, colX[2] + 2, y + rowHeight/2);
        
        // Contenu Image (QR Code)
        const qrUrl = qrCodes[student.id];
        if (qrUrl) {
            const imgSize = 18;
            const xImg = colX[4] + (colW[4] - imgSize) / 2;
            const yImg = y + 2;
            doc.addImage(qrUrl, 'PNG', xImg, yImg, imgSize, imgSize);
            
            // Code Texte sous le QR
            doc.setFont("courier", "bold");
            doc.setFontSize(8);
            doc.text(student.examCode, colX[4] + colW[4]/2, y + imgSize + 5, {align: 'center'});
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
        }

        y += rowHeight;
    });

    // --- PIED DE PAGE (Surveillants) ---
    if (y + 35 > pageHeight) {
        doc.addPage();
        y = 20;
    } else {
        y += 5;
    }

    const boxW = (pageWidth - 30) / 3;
    const boxH = 25;

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");

    // Surveillant 1
    doc.setDrawColor(0);
    doc.rect(15, y, boxW, boxH);
    doc.text("Surveillant 1", 15 + boxW/2, y + 6, {align: 'center'});
    doc.setFont("helvetica", "normal");
    doc.text("Nom & Signature", 15 + boxW/2, y + 20, {align: 'center'});

    // Surveillant 2
    doc.setFont("helvetica", "bold");
    doc.rect(15 + boxW, y, boxW, boxH);
    doc.text("Surveillant 2", 15 + boxW + boxW/2, y + 6, {align: 'center'});
    doc.setFont("helvetica", "normal");
    doc.text("Nom & Signature", 15 + boxW + boxW/2, y + 20, {align: 'center'});

    // Administration
    doc.setFont("helvetica", "bold");
    doc.rect(15 + boxW * 2, y, boxW, boxH);
    doc.text("Administration", 15 + boxW*2 + boxW/2, y + 6, {align: 'center'});
    doc.setFont("helvetica", "normal");
    doc.text("Cachet & Signature", 15 + boxW*2 + boxW/2, y + 20, {align: 'center'});

    // Note de bas de page
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.text("Tout étudiant absent ou sans signature sera considéré comme absent.", 15, y + boxH + 5);

    doc.save('Feuille_Emargement_Officielle.pdf');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Générateur & Émargement</h2>
          <p className="text-slate-500 max-w-lg">
            Téléchargez la <strong>Feuille d'Émargement Officielle</strong> (avec codes à détacher) ou les étiquettes seules.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Nouveau Bouton Principal */}
          <button 
            onClick={handleDownloadAttendanceSheet}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-bold transition shadow-md"
          >
            <ClipboardList className="w-5 h-5" />
            Émargement Officiel (PDF)
          </button>

          {/* Bouton Secondaire (Étiquettes seules) */}
          <button 
            onClick={handleDownloadLabels}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-3 rounded-lg font-medium transition"
          >
            <FileDown className="w-5 h-5" />
            Étiquettes Seules
          </button>
        </div>
      </div>

      <div className="bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500 no-print">
        <p>Aperçu écran des codes générés (utilisez le bouton PDF ci-dessus pour l'impression officielle)</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 print-grid">
        {students.map((student) => (
          <div key={student.id} className="bg-white border-2 border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center text-center page-break print:border-black print:break-inside-avoid">
            <h3 className="font-bold text-lg uppercase text-slate-900">{student.lastName} {student.firstName}</h3>
            <p className="text-xs text-slate-500 mb-2">Matricule: {student.studentId}</p>
            
            {qrCodes[student.id] ? (
              <img src={qrCodes[student.id]} alt="QR Code" className="w-32 h-32 object-contain print:w-28 print:h-28" />
            ) : (
              <div className="w-32 h-32 bg-slate-100 flex items-center justify-center text-slate-400">Loading...</div>
            )}
            
            <div className="mt-2 font-mono font-bold text-xl tracking-wider text-slate-800 border-t border-slate-100 w-full pt-2 print:text-black">
              {student.examCode}
            </div>
            <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest print:text-slate-600">Code Officiel</p>
          </div>
        ))}
      </div>
    </div>
  );
};