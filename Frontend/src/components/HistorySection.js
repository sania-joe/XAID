import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, 
  Filter, 
  Search, 
  Download, 
  Trash2, 
  Eye, 
  Calendar,
  FileText,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiService } from '../services/apiService';

const HistorySection = ({ onViewAnalysis }) => {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: 'all',
    search: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });

  useEffect(() => {
    loadHistory();
  }, [filters, pagination.page]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const { items, total } = await apiService.getHistory(pagination.page, pagination.limit, filters);
      // Map backend shape to UI
      const mapped = items.map(a => ({
        id: a.id,
        patientName: a.results?.patientName || 'My Analysis',
        prediction: a.prediction,
        confidence: parseFloat(a.confidence),
        status: (a.prediction || 'normal').toLowerCase().includes('normal') ? 'normal' : 'critical',
        createdAt: a.createdAt,
        hasAudio: !!a.hasAudio,
        results: a.results,
        files: a.files || null,
      }));
      setAnalyses(mapped);
      setPagination(prev => ({ ...prev, total }));
    } catch (error) {
      console.error('Failed to load history:', error);
      toast.error('Failed to load analysis history');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnalysis = async (analysisId) => {
    if (window.confirm('Are you sure you want to delete this analysis?')) {
      try {
        await apiService.deleteAnalysis(analysisId);
        setAnalyses(prev => prev.filter(analysis => analysis.id !== analysisId));
        toast.success('Analysis deleted successfully');
      } catch (error) {
        toast.error('Failed to delete analysis');
      }
    }
  };

  const handleDownloadReport = async (analysisId) => {
    try {
      // Mock download operation
      toast.success('Report downloaded successfully');
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'normal':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'critical':
        return 'text-red-600 bg-red-100 border-red-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'normal':
        return <CheckCircle className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      case 'critical':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredAnalyses = analyses.filter(analysis => {
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      return (
        analysis.patientName?.toLowerCase().includes(searchTerm) ||
        analysis.prediction?.toLowerCase().includes(searchTerm) ||
        analysis.id?.toString().includes(searchTerm)
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-4">Analysis History</h2>
        <p className="text-slate-600">
          View and manage your past medical analyses
        </p>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="medical-card mb-8"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-slate-500" />
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="normal">Normal</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-slate-500" />
            <select
              value={filters.dateRange}
              onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 flex-1">
            <Search className="w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by patient name, prediction, or ID..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </motion.div>

      {/* Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
      >
        <div className="medical-card text-center">
          <TrendingUp className="w-8 h-8 text-primary-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-primary-600">{pagination.total}</div>
          <div className="text-sm text-slate-600">Total Analyses</div>
        </div>
        <div className="medical-card text-center">
          <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-green-600">
            {analyses.filter(a => a.status === 'normal').length}
          </div>
          <div className="text-sm text-slate-600">Normal Results</div>
        </div>
        <div className="medical-card text-center">
          <AlertTriangle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-yellow-600">
            {analyses.filter(a => a.status === 'warning').length}
          </div>
          <div className="text-sm text-slate-600">Warnings</div>
        </div>
        <div className="medical-card text-center">
          <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-red-600">
            {analyses.filter(a => a.status === 'critical').length}
          </div>
          <div className="text-sm text-slate-600">Critical</div>
        </div>
      </motion.div>

      {/* Analysis List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {loading ? (
          <div className="medical-card text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading analysis history...</p>
          </div>
        ) : filteredAnalyses.length === 0 ? (
          <div className="medical-card text-center py-12">
            <History className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Analyses Found</h3>
            <p className="text-slate-600">
              {filters.search || filters.status !== 'all' 
                ? 'No analyses match your current filters.'
                : 'Start your first analysis to see results here.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAnalyses.map((analysis, index) => (
              <motion.div
                key={analysis.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="medical-card hover:shadow-lg transition-shadow duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-lg border ${getStatusColor(analysis.status)}`}>
                      {getStatusIcon(analysis.status)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        {analysis.patientName || `Analysis #${analysis.id}`}
                      </h3>
                      <p className="text-slate-600 text-sm">
                        {formatDate(analysis.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="text-right">
                      <div className="font-semibold">{analysis.prediction}</div>
                      <div className="text-sm text-slate-600">
                        {(analysis.confidence * 100).toFixed(1)}% confidence
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onViewAnalysis(analysis)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDownloadReport(analysis.id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Download Report"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteAnalysis(analysis.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Analysis"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <div className="flex items-center space-x-4">
                      <span>ID: {analysis.id}</span>
                      <span>•</span>
                      <span>{analysis.hasAudio ? 'X-Ray + Audio' : 'X-Ray Only'}</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(analysis.status)}`}>
                      {analysis.status}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Pagination */}
      {pagination.total > pagination.limit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-center mt-8"
        >
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page === 1}
              className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-slate-600">
              Page {pagination.page} of {Math.ceil(pagination.total / pagination.limit)}
            </span>
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)}
              className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default HistorySection;
