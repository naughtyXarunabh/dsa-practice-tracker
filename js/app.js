// Main Application Logic for DSA Practice Tracker
class DSAApp {
    constructor() {
        this.storage = new StorageManager();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboard();
        this.loadProblems();
        this.loadAnalytics();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e));
        });

        // Modal controls
        const addModal = document.getElementById('add-modal');
        if (addModal) {
            addModal.querySelector('.close').addEventListener('click', () => this.closeAddModal());
            addModal.addEventListener('click', (e) => {
                if (e.target === addModal) this.closeAddModal();
            });
        }

        // Form submission
        const form = document.getElementById('add-problem-form');
        if (form) {
            form.addEventListener('submit', (e) => this.handleAddProblem(e));
        }

        // Search and filters
        const searchInput = document.getElementById('search-problems');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e));
        }

        const platformFilter = document.getElementById('filter-platform');
        if (platformFilter) {
            platformFilter.addEventListener('change', (e) => this.handleFilter(e));
        }

        const difficultyFilter = document.getElementById('filter-difficulty');
        if (difficultyFilter) {
            difficultyFilter.addEventListener('change', (e) => this.handleFilter(e));
        }

        // Export buttons
        document.querySelectorAll('[onclick^="export"]').forEach(btn => {
            btn.removeAttribute('onclick');
        });

        document.querySelector('button[onclick="exportCSV()"]')?.addEventListener('click', () => this.exportCSV());
        document.querySelector('button[onclick="exportJSON()"]')?.addEventListener('click', () => this.exportJSON());
        document.querySelector('button[onclick="exportPDF()"]')?.addEventListener('click', () => this.exportPDF());
    }

    switchTab(event) {
        const tabId = event.target.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        event.target.classList.add('active');
        document.getElementById(tabId).classList.add('active');
    }

    loadDashboard() {
        const problems = this.storage.getAllProblems();
        const totalProblems = problems.length;
        const totalTime = problems.reduce((sum, p) => sum + (p.timeSpent || 0), 0);
        const streak = this.storage.calculateStreak();
        const level = this.storage.calculateLevel();

        document.getElementById('total-problems').textContent = totalProblems;
        document.getElementById('total-time').textContent = `${Math.floor(totalTime / 60)}h ${totalTime % 60}m`;
        document.getElementById('current-streak').textContent = `${streak} days`;
        document.getElementById('current-level').textContent = level;

        this.loadRecentActivity();
    }

    loadRecentActivity() {
        const problems = this.storage.getAllProblems();
        const recentProblems = problems.slice(0, 5);
        const recentProblemsList = document.getElementById('recent-problems');

        if (recentProblems.length === 0) {
            recentProblemsList.innerHTML = '<p class="no-data">No problems solved yet. Start by adding your first problem!</p>';
            return;
        }

        recentProblemsList.innerHTML = recentProblems.map(problem => `
            <div class="problem-card">
                <div class="problem-header">
                    <h3 class="problem-title">${problem.title}</h3>
                    <span class="difficulty-badge difficulty-${problem.difficulty.toLowerCase()}">${problem.difficulty}</span>
                </div>
                <div class="problem-meta">
                    <span class="problem-tag">${problem.platform}</span>
                    <span class="problem-tag">${problem.timeSpent}m</span>
                </div>
                <div class="problem-details">
                    <p>${problem.dateSolved}</p>
                </div>
            </div>
        `).join('');
    }

    loadProblems() {
        const problems = this.storage.getAllProblems();
        const problemsList = document.getElementById('problems-list');

        if (problems.length === 0) {
            problemsList.innerHTML = '<p class="no-data">No problems added yet. Start by adding your first problem!</p>';
            return;
        }

        problemsList.innerHTML = problems.map(problem => `
            <div class="problem-card">
                <div class="problem-header">
                    <h3 class="problem-title">${problem.title}</h3>
                    <span class="difficulty-badge difficulty-${problem.difficulty.toLowerCase()}">${problem.difficulty}</span>
                </div>
                <div class="problem-meta">
                    ${problem.tags.map(tag => `<span class="problem-tag">${tag}</span>`).join('')}
                </div>
                <div class="problem-details">
                    <p><strong>Platform:</strong> ${problem.platform}</p>
                    <p><strong>Time:</strong> ${problem.timeSpent}m</p>
                    <p><strong>Date:</strong> ${problem.dateSolved}</p>
                    ${problem.notes ? `<p><strong>Notes:</strong> ${problem.notes}</p>` : ''}
                </div>
                <div class="problem-actions">
                    <button class="btn secondary" onclick="dsaApp.editProblem('${problem.id}')">Edit</button>
                    <button class="btn danger" onclick="dsaApp.deleteProblem('${problem.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }

    loadAnalytics() {
        const problems = this.storage.getAllProblems();
        this.renderProgressChart(problems);
        this.renderDifficultyChart(problems);
        this.renderPlatformChart(problems);
        this.renderMonthlyChart(problems);
    }

    renderProgressChart(problems) {
        const ctx = document.getElementById('progress-chart');
        if (!ctx) return;

        const dailyData = this.storage.getDailyProgress(30);
        const labels = Object.keys(dailyData).sort();
        const values = Object.values(dailyData);

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Problems Solved',
                    data: values,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.2)',
                    tension: 0.1,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: true
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    renderDifficultyChart(problems) {
        const ctx = document.getElementById('difficulty-chart');
        if (!ctx) return;

        const difficultyCount = this.storage.getDifficultyCount();
        const labels = Object.keys(difficultyCount);
        const values = Object.values(difficultyCount);

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    renderPlatformChart(problems) {
        const ctx = document.getElementById('platform-chart');
        if (!ctx) return;

        const platformCount = this.storage.getPlatformCount();
        const labels = Object.keys(platformCount);
        const values = Object.values(platformCount);

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Problems Solved',
                    data: values,
                    backgroundColor: '#667eea',
                    borderColor: '#5a6fd8',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    renderMonthlyChart(problems) {
        const ctx = document.getElementById('monthly-chart');
        if (!ctx) return;

        const monthlyData = this.storage.getMonthlyProgress();
        const labels = Object.keys(monthlyData).sort();
        const values = labels.map(month => monthlyData[month].count);

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Problems Solved',
                    data: values,
                    backgroundColor: 'rgba(102, 126, 234, 0.6)',
                    borderColor: '#667eea',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    openAddModal() {
        document.getElementById('add-modal').style.display = 'block';
    }

    closeAddModal() {
        document.getElementById('add-modal').style.display = 'none';
        document.getElementById('add-problem-form').reset();
    }

    handleAddProblem(event) {
        event.preventDefault();
        const form = event.target;
        
        const problem = {
            title: form['problem-title'].value,
            platform: form['problem-platform'].value,
            difficulty: form['problem-difficulty'].value,
            tags: form['problem-tags'].value ? form['problem-tags'].value.split(',').map(tag => tag.trim()) : [],
            dateSolved: new Date().toISOString().split('T')[0],
            timeSpent: parseInt(form['problem-time'].value) || 0,
            attempts: parseInt(form['problem-attempts'].value) || 1,
            notes: form['problem-notes'].value,
            solutionLink: form['problem-link'].value
        };

        this.storage.addProblem(problem);
        this.loadDashboard();
        this.loadProblems();
        this.loadAnalytics();
        this.closeAddModal();
    }

    handleSearch(event) {
        const searchTerm = event.target.value.toLowerCase();
        const problems = this.storage.getAllProblems();
        const filtered = problems.filter(problem =>
            problem.title.toLowerCase().includes(searchTerm) ||
            problem.platform.toLowerCase().includes(searchTerm) ||
            problem.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
        
        this.loadProblems(filtered);
    }

    handleFilter(event) {
        const platformFilter = document.getElementById('filter-platform').value;
        const difficultyFilter = document.getElementById('filter-difficulty').value;
        
        const filters = {};
        if (platformFilter) filters.platform = platformFilter;
        if (difficultyFilter) filters.difficulty = difficultyFilter;
        
        const filtered = this.storage.getFilteredProblems(filters);
        this.loadProblems(filtered);
    }

    editProblem(id) {
        // Implementation for editing - can be added later
        alert('Edit functionality coming soon!');
    }

    deleteProblem(id) {
        if (confirm('Are you sure you want to delete this problem?')) {
            this.storage.deleteProblem(id);
            this.loadDashboard();
            this.loadProblems();
            this.loadAnalytics();
        }
    }

    exportCSV() {
        const problems = this.storage.getAllProblems();
        const csv = [
            ['Title', 'Platform', 'Difficulty', 'Date', 'Time Spent', 'Tags', 'Notes'],
            ...problems.map(p => [
                p.title,
                p.platform,
                p.difficulty,
                p.dateSolved,
                p.timeSpent,
                p.tags.join(';'),
                p.notes
            ])
        ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dsa-practice-tracker.csv';
        a.click();
        URL.revokeObjectURL(url);
    }

    exportJSON() {
        const data = this.storage.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dsa-practice-tracker.json';
        a.click();
        URL.revokeObjectURL(url);
    }

    exportPDF() {
        const problems = this.storage.getAllProblems();
        const stats = this.storage.getStatistics();
        
        const doc = new jsPDF();
        
        doc.setFontSize(20);
        doc.text('DSA Practice Tracker Report', 20, 20);
        
        doc.setFontSize(12);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
        
        doc.setFontSize(14);
        doc.text('Summary:', 20, 50);
        doc.setFontSize(12);
        doc.text(`Total Problems: ${stats.totalProblems}`, 20, 60);
        doc.text(`Total Time: ${Math.floor(stats.totalTime / 60)}h ${stats.totalTime % 60}m`, 20, 70);
        doc.text(`Current Streak: ${stats.streak} days`, 20, 80);
        doc.text(`Level: ${stats.level}`, 20, 90);
        
        doc.save('dsa-practice-tracker-report.pdf');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dsaApp = new DSAApp();
});

// Global functions for onclick handlers
function openAddModal() {
    window.dsaApp.openAddModal();
}

function closeAddModal() {
    window.dsaApp.closeAddModal();
}

function exportCSV() {
    window.dsaApp.exportCSV();
}

function exportJSON() {
    window.dsaApp.exportJSON();
}

function exportPDF() {
    window.dsaApp.exportPDF();
}
