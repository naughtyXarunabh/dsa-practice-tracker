// Export functionality for DSA Practice Tracker
class ExportManager {
    constructor(storage) {
        this.storage = storage;
    }

    // Export as CSV
    exportCSV() {
        const problems = this.storage.getAllProblems();
        if (problems.length === 0) {
            alert('No problems to export!');
            return;
        }

        const csv = [
            ['Title', 'Platform', 'Difficulty', 'Date Solved', 'Time Spent (min)', 'Attempts', 'Tags', 'Notes', 'Solution Link'],
            ...problems.map(p => [
                p.title,
                p.platform,
                p.difficulty,
                p.dateSolved,
                p.timeSpent,
                p.attempts,
                p.tags.join(';'),
                p.notes || '',
                p.solutionLink || ''
            ])
        ].map(row => row.map(cell => `"${cell.toString().replace(/"/g, '""')}"`).join(',')).join('\n');

        this.downloadFile(csv, 'dsa-practice-tracker.csv', 'text/csv');
    }

    // Export as JSON
    exportJSON() {
        const data = this.storage.exportData();
        const json = JSON.stringify(data, null, 2);
        this.downloadFile(json, 'dsa-practice-tracker.json', 'application/json');
    }

    // Export as PDF
    exportPDF() {
        const problems = this.storage.getAllProblems();
        const stats = this.storage.getStatistics();

        if (typeof window.jspdf === 'undefined') {
            alert('PDF export requires jsPDF library. Please check your internet connection.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(20);
        doc.text('DSA Practice Tracker Report', 20, 20);

        // Date
        doc.setFontSize(12);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);

        // Summary
        doc.setFontSize(16);
        doc.text('Summary', 20, 45);

        doc.setFontSize(12);
        doc.text(`Total Problems: ${stats.totalProblems}`, 20, 55);
        doc.text(`Total Time: ${Math.floor(stats.totalTime / 60)}h ${stats.totalTime % 60}m`, 20, 65);
        doc.text(`Current Streak: ${stats.streak} days`, 20, 75);
        doc.text(`Level: ${stats.level}`, 20, 85);

        // Difficulty Distribution
        doc.setFontSize(16);
        doc.text('Difficulty Distribution', 20, 100);

        let yPos = 110;
        Object.entries(stats.difficultyCount).forEach(([difficulty, count]) => {
            doc.text(`${difficulty}: ${count} problems`, 20, yPos);
            yPos += 10;
        });

        // Platform Usage
        doc.setFontSize(16);
        doc.text('Platform Usage', 20, yPos + 10);
        yPos += 20;

        Object.entries(stats.platformCount).forEach(([platform, count]) => {
            doc.text(`${platform}: ${count} problems`, 20, yPos);
            yPos += 10;
        });

        // Recent Problems
        doc.addPage();
        doc.setFontSize(16);
        doc.text('Recent Problems', 20, 20);

        yPos = 30;
        problems.slice(0, 10).forEach((problem, index) => {
            if (yPos > 280) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFontSize(12);
            doc.text(`${index + 1}. ${problem.title}`, 20, yPos);
            doc.text(`   Platform: ${problem.platform}`, 20, yPos + 7);
            doc.text(`   Difficulty: ${problem.difficulty}`, 20, yPos + 14);
            doc.text(`   Date: ${problem.dateSolved}`, 20, yPos + 21);
            doc.text(`   Time: ${problem.timeSpent} min`, 20, yPos + 28);
            
            yPos += 35;
        });

        doc.save('dsa-practice-tracker-report.pdf');
    }

    // Export chart as image
    exportChart(chartId, filename) {
        const canvas = document.getElementById(chartId);
        if (!canvas) {
            alert('Chart not found!');
            return;
        }

        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || `${chartId}.png`;
        a.click();
    }

    // Import from JSON
    importJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (this.storage.importData(data)) {
                        resolve('Data imported successfully!');
                    } else {
                        reject('Invalid data format!');
                    }
                } catch (error) {
                    reject('Invalid JSON file!');
                }
            };
            reader.readAsText(file);
        });
    }

    // Download file helper
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Generate sample report
    generateSampleReport() {
        const problems = this.storage.getAllProblems();
        const stats = this.storage.getStatistics();

        return {
            summary: {
                totalProblems: stats.totalProblems,
                totalTime: stats.totalTime,
                streak: stats.streak,
                level: stats.level
            },
            difficultyBreakdown: stats.difficultyCount,
            platformBreakdown: stats.platformCount,
            problems: problems
        };
    }
}

// Initialize export manager
let exportManager;
