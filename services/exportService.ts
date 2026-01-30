import { GradedStudent } from '../types';
import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportToExcel = async (data: GradedStudent[], moduleName: string) => {
  // Création du classeur
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'ExamGrade Pro Platform';
  workbook.created = new Date();

  // Ajout de la feuille
  const sheet = workbook.addWorksheet('Relevé de Notes', {
    views: [{ state: 'frozen', ySplit: 1 }] // Figer la première ligne
  });

  // Définition des colonnes
  sheet.columns = [
    { header: 'Matricule', key: 'studentId', width: 15 },
    { header: 'Nom', key: 'lastName', width: 25 },
    { header: 'Prénom', key: 'firstName', width: 25 },
    { header: 'Groupe', key: 'group', width: 10 },
    { header: 'Code Examen', key: 'examCode', width: 20 },
    { header: 'Note (/20)', key: 'grade', width: 15 },
    { header: 'Date de saisie', key: 'date', width: 22 },
    { header: 'Remarques', key: 'notes', width: 40 },
  ];

  // --- STYLE DE L'EN-TÊTE ---
  const headerRow = sheet.getRow(1);
  headerRow.height = 30;
  
  headerRow.eachCell((cell) => {
    cell.font = { 
      name: 'Arial', 
      family: 2, 
      size: 12, 
      bold: true, 
      color: { argb: 'FFFFFFFF' } // Blanc
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F46E5' } // Indigo 600
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'medium' },
      right: { style: 'thin' }
    };
  });

  // --- AJOUT DES DONNÉES ---
  data.forEach((student) => {
    const row = sheet.addRow({
      studentId: student.studentId,
      lastName: student.lastName.toUpperCase(),
      firstName: student.firstName,
      group: student.group,
      examCode: student.examCode,
      grade: student.grade,
      date: new Date(student.timestamp).toLocaleString(),
      notes: student.notes || ''
    });

    row.height = 24; // Hauteur de ligne confortable

    // Styling des cellules de la ligne
    row.eachCell((cell, colNumber) => {
      // Bordures pour toutes les cellules
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
      };
      
      // Alignement
      if (colNumber === 2 || colNumber === 3 || colNumber === 8) {
        cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }

      // Police par défaut
      cell.font = { name: 'Arial', size: 11, color: { argb: 'FF1E293B' } };
    });

    // --- FORMATAGE CONDITIONNEL (Note) ---
    // La note est à la colonne 6
    const gradeCell = row.getCell(6);
    gradeCell.font = { name: 'Arial', size: 11, bold: true };
    
    if (student.grade >= 10) {
      gradeCell.font = { ...gradeCell.font, color: { argb: 'FF059669' } }; // Vert Emeraude
      gradeCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFECFDF5' } // Fond vert très clair
      };
    } else {
      gradeCell.font = { ...gradeCell.font, color: { argb: 'FFDC2626' } }; // Rouge
      gradeCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFEF2F2' } // Fond rouge très clair
      };
    }
  });

  // Génération du fichier Blob
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  
  // Téléchargement
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Notes_${moduleName}_${new Date().toISOString().split('T')[0]}.xlsx`;
  anchor.click();
  window.URL.revokeObjectURL(url);
};

export const exportToPDF = (data: GradedStudent[], moduleName: string, professorName: string) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(18);
  doc.text("Relevé de Notes - Examen Final", 14, 20);
  
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Module: ${moduleName}`, 14, 30);
  doc.text(`Professeur: ${professorName}`, 14, 36);
  doc.text(`Date d'export: ${new Date().toLocaleDateString()}`, 14, 42);

  const tableColumn = ["Matricule", "Nom", "Prénom", "Groupe", "Note"];
  const tableRows: any[] = [];

  data.forEach(student => {
    const studentData = [
      student.studentId,
      student.lastName.toUpperCase(),
      student.firstName,
      student.group,
      student.grade.toFixed(2)
    ];
    tableRows.push(studentData);
  });

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 50,
    theme: 'grid',
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229] }, // Indigo 600
  });

  doc.save(`Notes_${moduleName}.pdf`);
};