import React, { useState } from 'react';
import { Database, UploadCloud, AlertTriangle, CheckCircle, XCircle, Loader2, Download } from 'lucide-react';
import { Card, Button } from '../../components/ui';
import { auth } from '../../lib/firebase';

export const DatabaseManagement = () => {
  const [sqlFile, setSqlFile] = useState<File | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [targetTable, setTargetTable] = useState<'documents' | 'users'>('documents');
  const [isUploadingSql, setIsUploadingSql] = useState(false);
  const [isUploadingCsv, setIsUploadingCsv] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [sqlResult, setSqlResult] = useState<{ success: boolean; message: string; errors?: any[] } | null>(null);
  const [csvResult, setCsvResult] = useState<{ success: boolean; message: string; errors?: any[] } | null>(null);

  const [backupFormat, setBackupFormat] = useState<'csv' | 'sql'>('csv');

  const handleGenerateBackup = async () => {
    setIsDownloading(true);
    try {
      const token = auth.currentUser?.uid;
      const response = await fetch(`/api/db-admin/backup?format=${backupFormat}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate backup');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `amarach_backup_${new Date().getTime()}.${backupFormat}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to download backup. You might not have permission.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSqlUpload = async () => {
    if (!sqlFile) return;
    setIsUploadingSql(true);
    setSqlResult(null);

    const formData = new FormData();
    formData.append('file', sqlFile);

    try {
      const token = auth.currentUser?.uid;
      const response = await fetch('/api/db-admin/restore-sql', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        setSqlResult({ success: true, message: data.message, errors: data.errors });
        setSqlFile(null); // Clear file on success
      } else {
        setSqlResult({ success: false, message: data.error || 'Failed to process SQL file.' });
      }
    } catch (error: any) {
      setSqlResult({ success: false, message: 'Network error or server unreachable.' });
    } finally {
      setIsUploadingSql(false);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setIsUploadingCsv(true);
    setCsvResult(null);

    const formData = new FormData();
    formData.append('file', csvFile);
    formData.append('targetTable', targetTable);

    try {
      const token = auth.currentUser?.uid;
      const response = await fetch('/api/db-admin/restore-csv', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        setCsvResult({ success: true, message: data.message, errors: data.errors });
        setCsvFile(null); // Clear file on success
      } else {
        setCsvResult({ success: false, message: data.error || 'Failed to process CSV file.' });
      }
    } catch (error: any) {
      setCsvResult({ success: false, message: 'Network error or server unreachable.' });
    } finally {
      setIsUploadingCsv(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
          <Database size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Database Management</h2>
          <p className="text-sm text-slate-500">Update schema and restore data from backups</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SQL Restore Card */}
        <Card className="p-6 border-orange-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Database size={120} />
          </div>
          <div className="relative z-10 space-y-6">
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                Execute SQL File <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-md font-bold uppercase tracking-wider">Danger Zone</span>
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Upload a <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">.sql</code> file to execute raw queries against the database. Use this for schema updates (CREATE, ALTER) or restoring full database dumps.
              </p>
              <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg flex gap-3 text-orange-800 text-sm mt-2">
                <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                <p>This action is irreversible. Executing malicious or incorrect SQL can corrupt your database. Proceed with caution.</p>
              </div>
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:bg-slate-50 transition-colors">
              <input
                type="file"
                accept=".sql"
                className="hidden"
                id="sql-upload"
                onChange={(e) => setSqlFile(e.target.files?.[0] || null)}
              />
              <label htmlFor="sql-upload" className="cursor-pointer flex flex-col items-center gap-2">
                <UploadCloud size={32} className={sqlFile ? "text-blue-500" : "text-slate-400"} />
                <span className="text-sm font-medium text-slate-700">
                  {sqlFile ? sqlFile.name : "Click to select a .sql file"}
                </span>
                <span className="text-xs text-slate-500">Max size: 10MB</span>
              </label>
            </div>

            <Button 
              onClick={handleSqlUpload} 
              disabled={!sqlFile || isUploadingSql}
              className="w-full bg-red-600 hover:bg-red-700 text-white gap-2"
            >
              {isUploadingSql ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
              {isUploadingSql ? 'Executing...' : 'Execute SQL File'}
            </Button>

            {sqlResult && (
              <div className={`p-4 rounded-xl text-sm border flex items-start gap-3 ${sqlResult.success ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                {sqlResult.success ? <CheckCircle size={18} className="shrink-0 mt-0.5" /> : <XCircle size={18} className="shrink-0 mt-0.5" />}
                <div>
                  <p className="font-bold">{sqlResult.success ? 'Success' : 'Error'}</p>
                  <p>{sqlResult.message}</p>
                  {sqlResult.errors && sqlResult.errors.length > 0 && (
                    <div className="mt-2 text-xs opacity-80 max-h-32 overflow-y-auto bg-white/50 p-2 rounded">
                      <p className="font-bold mb-1">Top Errors:</p>
                      {sqlResult.errors.map((e, idx) => (
                        <div key={idx} className="mb-1 pb-1 border-b border-black/10 last:border-0">
                          <code className="block bg-black/5 p-1 rounded mb-1">{e.query || JSON.stringify(e.row)}</code>
                          <span className="text-red-600">{e.error}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* CSV Restore Card */}
        <Card className="p-6 border-blue-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Database size={120} />
          </div>
          <div className="relative z-10 space-y-6">
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                Restore CSV Data
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Upload a <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">.csv</code> file to batch insert or update records. Existing records with the same primary key will be updated.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Target Table</label>
              <select 
                value={targetTable}
                onChange={(e) => setTargetTable(e.target.value as any)}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm font-medium shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="documents">documents (Generic Collections Data)</option>
                <option value="users">users (Authentication & Profiles)</option>
              </select>
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:bg-slate-50 transition-colors mt-4">
              <input
                type="file"
                accept=".csv"
                className="hidden"
                id="csv-upload"
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              />
              <label htmlFor="csv-upload" className="cursor-pointer flex flex-col items-center gap-2">
                <UploadCloud size={32} className={csvFile ? "text-blue-500" : "text-slate-400"} />
                <span className="text-sm font-medium text-slate-700">
                  {csvFile ? csvFile.name : "Click to select a .csv file"}
                </span>
                <span className="text-xs text-slate-500">Headers must match table columns exactly</span>
              </label>
            </div>

            <Button 
              onClick={handleCsvUpload} 
              disabled={!csvFile || isUploadingCsv}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-2"
            >
              {isUploadingCsv ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
              {isUploadingCsv ? 'Restoring...' : 'Restore CSV Data'}
            </Button>

            {csvResult && (
              <div className={`p-4 rounded-xl text-sm border flex items-start gap-3 ${csvResult.success ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                {csvResult.success ? <CheckCircle size={18} className="shrink-0 mt-0.5" /> : <XCircle size={18} className="shrink-0 mt-0.5" />}
                <div>
                  <p className="font-bold">{csvResult.success ? 'Success' : 'Error'}</p>
                  <p>{csvResult.message}</p>
                  {csvResult.errors && csvResult.errors.length > 0 && (
                    <div className="mt-2 text-xs opacity-80 max-h-32 overflow-y-auto bg-white/50 p-2 rounded">
                      <p className="font-bold mb-1">Top Errors:</p>
                      {csvResult.errors.map((e, idx) => (
                        <div key={idx} className="mb-1 pb-1 border-b border-black/10 last:border-0">
                          <code className="block bg-black/5 p-1 rounded mb-1">{JSON.stringify(e.row)}</code>
                          <span className="text-red-600">{e.error}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Generate Backup Card */}
        <Card className="p-6 border-emerald-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Download size={120} />
          </div>
          <div className="relative z-10 space-y-6">
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                Generate Database Backup
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Export your database records as either a CSV file (for spreadsheet analysis) or a SQL file (for direct database restoration).
              </p>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Export Format (Full Database Backup)</label>
              <div className="flex gap-4">
                <label className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer transition-colors ${backupFormat === 'csv' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  <input 
                    type="radio" 
                    name="backupFormat" 
                    value="csv" 
                    checked={backupFormat === 'csv'}
                    onChange={(e) => setBackupFormat('csv')}
                    className="hidden" 
                  />
                  CSV Format
                </label>
                <label className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer transition-colors ${backupFormat === 'sql' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  <input 
                    type="radio" 
                    name="backupFormat" 
                    value="sql" 
                    checked={backupFormat === 'sql'}
                    onChange={(e) => setBackupFormat('sql')}
                    className="hidden" 
                  />
                  SQL Format
                </label>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">
                A full database backup will include all records from all collections.
              </p>
              
              <Button 
                onClick={handleGenerateBackup} 
                disabled={isDownloading}
                className="w-full gap-2 bg-slate-900 hover:bg-slate-800 text-white"
              >
                {isDownloading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Generating Backup...
                  </>
                ) : (
                  <>
                    <Download size={18} />
                    Generate Full Backup
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
