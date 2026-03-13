'use client';

import { Button } from '@/components/ui/Button';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="mb-8 border-b border-gray-200 dark:border-gray-800 pb-5">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Platform Settings</h1>
        <p className="text-gray-500 dark:text-gray-400">Configure global platform behavior, AI thresholds, and integrations.</p>
      </div>

      <div className="space-y-8 text-gray-900 dark:text-gray-100">
        
        {/* ML Model Config */}
        <div>
          <h2 className="text-xl font-semibold mb-4">AI Prediction Service Configuration</h2>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
              <div>
                <p className="font-medium">Model Endpoint URL</p>
                <p className="text-sm text-gray-500">The FastAPI endpoint serving scikit-learn predictions</p>
              </div>
              <input type="text" disabled value="http://localhost:8001/predict" className="border border-gray-200 dark:border-gray-700 rounded p-2 text-sm bg-gray-50 dark:bg-gray-800 w-64" />
            </div>
            <div className="p-5 flex justify-between items-center">
              <div>
                <p className="font-medium">Risk Score Threshold (Critical)</p>
                <p className="text-sm text-gray-500">Scores above this percentage immediately alert mentors</p>
              </div>
              <div className="flex items-center gap-2">
                <input type="number" defaultValue={85} className="border border-gray-200 dark:border-gray-700 rounded p-2 text-sm bg-gray-50 dark:bg-gray-800 w-20 text-center" />
                <span>%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sync Settings */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Data Integrations</h2>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm p-5 space-y-4">
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Learning Management System (LMS)</p>
                <p className="text-sm text-gray-500">Sync assignment grades and activity logs (e.g. Moodle, Canvas)</p>
              </div>
              <Button variant="outline">Connected: Moodle API</Button>
            </div>
            
            <div className="h-px bg-gray-100 dark:bg-gray-800 w-full"></div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Campus ID Scanners</p>
                <p className="text-sm text-gray-500">Library and cafeteria badge scans for engagement modeling</p>
              </div>
              <Button onClick={() => alert('Hardware scanner pairing mode activated. Looking for devices...')}>Connect Hardware</Button>
            </div>

          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => alert('Changes cancelled.')}>Cancel Changes</Button>
          <Button onClick={() => alert('Configuration saved successfully!')}>Save Configuration</Button>
        </div>

      </div>
    </div>
  );
}
