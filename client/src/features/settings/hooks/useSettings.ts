import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/src/lib/api';
import { ModelUsageItem, SettingsFormData, StorageProvider, LLMProvider } from '../types';

const initialSettings: SettingsFormData = {
  storageProvider: 'GITHUB',
  customPrompt: '',
  obsidianRepo: '',
  githubToken: '',
  s3Bucket: '',
  s3Region: '',
  s3AccessKeyId: '',
  s3SecretAccessKey: '',
  llmProvider: 'GEMINI',
  llmModel: 'gemini-2.5-flash-lite',
  llmApiKey: '',
};

export function useSettings() {
  const [formData, setFormData] = useState<SettingsFormData>(initialSettings);
  const [modelUsage, setModelUsage] = useState<ModelUsageItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await apiFetch('/api/settings');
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
            llmProvider: (data.llmProvider as LLMProvider) || 'GEMINI',
            llmModel: data.llmModel || 'gemini-2.5-flash-lite',
            llmApiKey: data.llmApiKey || '',
          });
          setModelUsage(Array.isArray(data.modelUsage) ? data.modelUsage : []);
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
    if (successMessage) toast.success(successMessage, {position: 'bottom-right'});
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
      await apiFetch('/api/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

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
    modelUsage,
    updateField,
    saveSettings,
    isSaving,
    saveSuccess,
  };
}

