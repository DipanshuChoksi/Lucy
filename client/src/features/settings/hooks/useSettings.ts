import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/src/lib/api';
import { SettingsFormData, StorageProvider } from '../types';

const initialSettings: SettingsFormData = {
  storageProvider: 'GITHUB',
  customPrompt: '',
  obsidianRepo: '',
  githubToken: '',
  s3Bucket: '',
  s3Region: '',
  s3AccessKeyId: '',
  s3SecretAccessKey: '',
};

export function useSettings() {
  const [formData, setFormData] = useState<SettingsFormData>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await apiFetch('/api/settings');
        if (response.ok) {
          const resData = await response.json();
          const data = resData?.data || resData;
          if (data) {
            setFormData({
              storageProvider: (data.storageProvider as StorageProvider) || 'GITHUB',
              obsidianRepo: data.obsidianRepo || '',
              githubToken: data.githubToken || '',
              s3Bucket: data.s3Bucket || '',
              s3Region: data.s3Region || '',
              s3AccessKeyId: data.s3AccessKeyId || '',
              s3SecretAccessKey: data.s3SecretAccessKey || '',
              customPrompt: data.customPrompt || '',
            });
          }
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    };

    fetchSettings();
  }, []);

  useEffect(() => {
    if (errorMessage) toast.error(errorMessage);
  }, [errorMessage]);

  useEffect(() => {
    if (successMessage) toast.success(successMessage, {position: 'top-right'});
  }, [successMessage]);

  const updateField = (field: keyof SettingsFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await apiFetch('/api/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const resData = await response.json().catch(() => ({}));
        throw new Error(resData.error || 'Failed to update settings');
      }

      setIsSaving(false);
      setSaveSuccess(true);
      setSuccessMessage('Settings updated successfully!');
      setTimeout(() => {
        setSaveSuccess(false);
        setSuccessMessage('');
      }, 5000);
    } catch (error: any) {
      console.error('Error saving settings:', error);
      setErrorMessage(error.message || 'Error saving settings');
      setIsSaving(false);
    }
  };

  return {
    formData,
    updateField,
    saveSettings,
    isSaving,
    saveSuccess,
  };
}

