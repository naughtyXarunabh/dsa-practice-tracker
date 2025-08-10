// Storage Management for DSA Practice Tracker
class StorageManager {
    constructor() {
        this.storageKey = 'dsaPracticeTracker';
        this.problems = this.loadProblems();
    }

    // Load problems from localStorage
    loadProblems() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading problems:', error);
            return [];
        }
    }

    // Save problems to localStorage
    saveProblems() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.problems));
            return true;
        } catch (error) {
            console.error('Error saving problems:', error);
            return false;
        }
    }

    // Add a new problem
    addProblem(problem) {
        const newProblem = {
            id: this.generateId(),
            title: problem.title,
            platform: problem.platform,
            difficulty: problem.difficulty,
            tags: problem.tags ? problem.tags.split(',').map(tag => tag.trim()) : [],
            dateSolved: problem.dateSolved || new Date().toISOString().split('T')[0],
            timeSpent: parseInt(problem.timeSpent) || 0,
            attempts: parseInt(problem.attempts) || 1,
            notes: problem.notes || '',
            solutionLink: problem.solutionLink || '',
            createdAt: new Date().toISOString()
        };

        this.problems.unshift(newProblem);
        this.saveProblems();
        return newProblem;
    }

    // Update an existing problem
    updateProblem(id, updatedProblem) {
        const index = this.problems.findIndex(p => p.id === id);
        if (index !== -1) {
            this.problems[index] = {
                ...this.problems[index],
                ...updatedProblem,
                tags: updatedProblem.tags ? updatedProblem.tags.split(',').map(tag => tag.trim()) : this.problems[index].tags,
                updatedAt: new Date().toISOString()
            };
            this.saveProblems();
            return this.problems[index];
        }
        return null;
    }

    // Delete a problem
    deleteProblem(id) {
        const initialLength = this.problems.length;
        this.problems = this.problems.filter(p => p.id !== id);
        if (this.problems.length < initialLength) {
            this.saveProblems();
            return true;
        }
        return false;
    }

    // Get all problems
    getAllProblems() {
        return [...this.problems];
    }

    // Get problems with filters
    getFilteredProblems(filters = {}) {
        let filtered = [...this.problems];

        if (filters.platform) {
            filtered = filtered.filter(p => p.platform === filters.platform);
        }

        if (filters.difficulty) {
            filtered = filtered.filter(p => p.difficulty === filters.difficulty);
        }

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(p => 
                p.title.toLowerCase().includes(searchTerm) ||
                p.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
                p.notes.toLowerCase().includes(searchTerm)
            );
        }

        return filtered;
    }

    // Get statistics
    getStatistics() {
        const totalProblems = this.problems.length;
        const totalTime = this.problems.reduce((sum, p) => sum + (p.timeSpent || 0), 0);
        const difficultyCount = this.getDifficultyCount();
        const platformCount = this.getPlatformCount();
        const streak = this.calculateStreak();
        const level = this.calculateLevel();

        return {
            totalProblems,
            totalTime,
            difficultyCount,
            platformCount,
            streak,
            level
        };
    }

    // Get difficulty distribution
    getDifficultyCount() {
        return this.problems.reduce((acc, problem) => {
            acc[problem.difficulty] = (acc[problem.difficulty] || 0) + 1;
            return acc;
        }, {});
    }

    // Get platform distribution
    getPlatformCount() {
        return this.problems.reduce((acc, problem) => {
            acc[problem.platform] = (acc[problem.platform] || 0) + 1;
            return acc;
        }, {});
    }

    // Calculate current streak
    calculateStreak() {
        if (this.problems.length === 0) return 0;

        const sortedProblems = [...this.problems].sort((a, b) => 
            new Date(b.dateSolved) - new Date(a.dateSolved)
        );

        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (const problem of sortedProblems) {
            const problemDate = new Date(problem.dateSolved);
            problemDate.setHours(0, 0, 0, 0);

            const diffDays = Math.floor((currentDate - problemDate) / (1000 * 60 * 60 * 24));

            if (diffDays === streak) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    }

    // Calculate user level based on problems solved
    calculateLevel() {
        const count = this.problems.length;
        if (count === 0) return 'Beginner';
        if (count <= 10) return 'Novice';
        if (count <= 25) return 'Intermediate';
        if (count <= 50) return 'Advanced';
        if (count <= 100) return 'Expert';
        return 'Master';
    }

    // Get problems by date range
    getProblemsByDateRange(startDate, endDate) {
        return this.problems.filter(problem => {
            const problemDate = new Date(problem.dateSolved);
            return problemDate >= new Date(startDate) && problemDate <= new Date(endDate);
        });
    }

    // Get monthly progress
    getMonthlyProgress() {
        const monthlyData = {};
        
        this.problems.forEach(problem => {
            const date = new Date(problem.dateSolved);
            const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!monthlyData[monthYear]) {
                monthlyData[monthYear] = { count: 0, easy: 0, medium: 0, hard: 0 };
            }
            
            monthlyData[monthYear].count++;
            monthlyData[monthYear][problem.difficulty.toLowerCase()]++;
        });

        return monthlyData;
    }

    // Get daily progress for the last 30 days
    getDailyProgress(days = 30) {
        const dailyData = {};
        const today = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            dailyData[dateString] = 0;
        }

        this.problems.forEach(problem => {
            if (dailyData.hasOwnProperty(problem.dateSolved)) {
                dailyData[problem.dateSolved]++;
            }
        });

        return dailyData;
    }

    // Export data
    exportData() {
        return {
            problems: this.problems,
            exportDate: new Date().toISOString(),
            statistics: this.getStatistics()
        };
    }

    // Import data
    importData(data) {
        try {
            if (data.problems && Array.isArray(data.problems)) {
                this.problems = data.problems;
                this.saveProblems();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    // Clear all data
    clearAllData() {
        this.problems = [];
        this.saveProblems();
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Backup data (returns JSON string)
    backupData() {
        return JSON.stringify(this.exportData(), null, 2);
    }

    // Restore data from JSON string
    restoreData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            return this.importData(data);
        } catch (error) {
            console.error('Error restoring data:', error);
            return false;
        }
    }
}

// Initialize storage manager
const storage = new StorageManager();
