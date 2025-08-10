// Chart Utilities for DSA Practice Tracker
class ChartManager {
    constructor(storage) {
        this.storage = storage;
        this.charts = {};
    }

    // Create progress over time chart
    createProgressChart(canvasId, days = 30) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const dailyData = this.storage.getDailyProgress(days);
        const labels = Object.keys(dailyData).sort();
        const values = Object.values(dailyData);

        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Problems Solved',
                    data: values,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.2)',
                    tension: 0.1,
                    fill: true,
                    pointBackgroundColor: '#667eea',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    },
                    x: {
                        ticks: {
                            maxTicksLimit: 10
                        }
                    }
                }
            }
        });
    }

    // Create difficulty distribution chart
    createDifficultyChart(canvasId) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const difficultyCount = this.storage.getDifficultyCount();
        const labels = Object.keys(difficultyCount);
        const values = Object.values(difficultyCount);

        return new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
                    borderColor: '#fff',
                    borderWidth: 2,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Create platform usage chart
    createPlatformChart(canvasId) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const platformCount = this.storage.getPlatformCount();
        const labels = Object.keys(platformCount);
        const values = Object.values(platformCount);

        return new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Problems Solved',
                    data: values,
                    backgroundColor: [
                        '#667eea',
                        '#764ba2',
                        '#f093fb',
                        '#4facfe',
                        '#43e97b',
                        '#fa709a'
                    ],
                    borderColor: '#fff',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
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

    // Create monthly progress chart
    createMonthlyChart(canvasId) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const monthlyData = this.storage.getMonthlyProgress();
        const labels = Object.keys(monthlyData).sort();
        const values = labels.map(month => monthlyData[month].count);

        return new Chart(ctx, {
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
                maintainAspectRatio: false,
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

    // Create tags frequency chart
    createTagsChart(canvasId) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const problems = this.storage.getAllProblems();
        const tagCount = {};

        problems.forEach(problem => {
            problem.tags.forEach(tag => {
                tagCount[tag] = (tagCount[tag] || 0) + 1;
            });
        });

        const sortedTags = Object.entries(tagCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10);

        const labels = sortedTags.map(([tag]) => tag);
        const values = sortedTags.map(([,count]) => count);

        return new Chart(ctx, {
            type: 'horizontalBar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Frequency',
                    data: values,
                    backgroundColor: 'rgba(102, 126, 234, 0.6)',
                    borderColor: '#667eea',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    // Create time analysis chart
    createTimeAnalysisChart(canvasId) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const problems = this.storage.getAllProblems();
        const timeByDifficulty = {};

        problems.forEach(problem => {
            if (!timeByDifficulty[problem.difficulty]) {
                timeByDifficulty[problem.difficulty] = [];
            }
            timeByDifficulty[problem.difficulty].push(problem.timeSpent || 0);
        });

        const labels = Object.keys(timeByDifficulty);
        const averages = labels.map(difficulty => {
            const times = timeByDifficulty[difficulty];
            return times.reduce((sum, time) => sum + time, 0) / times.length;
        });

        return new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Average Time (minutes)',
                    data: averages,
                    backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
                    borderColor: '#fff',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Average Time (minutes)'
                        }
                    }
                }
            }
        });
    }

    // Export chart as image
    exportChart(chart, filename) {
        if (!chart) return;

        const url = chart.toBase64Image();
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
    }

    // Update all charts
    updateAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.update();
        });
    }

    // Destroy all charts
    destroyAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
}

// Initialize chart manager
let chartManager;
