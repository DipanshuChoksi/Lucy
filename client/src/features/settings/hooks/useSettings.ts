import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/src/lib/api';
import { ModelUsageItem, SecretFieldKey, SecretStatus, SettingsFormData, StorageProvider, LLMProvider } from '../types';

const emptySecretStatus: Record<SecretFieldKey, SecretStatus> = {
  githubToken: { isSet: false, last4: null },
  s3AccessKeyId: { isSet: false, last4: null },
  s3SecretAccessKey: { isSet: false, last4: null },
  llmApiKey: { isSet: false, last4: null },
};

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
  const [secretStatus, setSecretStatus] = useState<Record<SecretFieldKey, SecretStatus>>(emptySecretStatus);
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
            githubToken: '',
            s3Bucket: data.s3Bucket || '',
            s3Region: data.s3Region || '',
            s3AccessKeyId: '',
            s3SecretAccessKey: '',
            customPrompt: data.customPrompt || '',
            llmProvider: (data.llmProvider as LLMProvider) || 'GEMINI',
            llmModel: data.llmModel || 'gemini-2.5-flash-lite',
            llmApiKey: '',
          });
          setSecretStatus({
            githubToken: data.githubToken || { isSet: false, last4: null },
            s3AccessKeyId: data.s3AccessKeyId || { isSet: false, last4: null },
            s3SecretAccessKey: data.s3SecretAccessKey || { isSet: false, last4: null },
            llmApiKey: data.llmApiKey || { isSet: false, last4: null },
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
      const data = await apiFetch('/api/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (data) {
        setSecretStatus({
          githubToken: data.githubToken || { isSet: false, last4: null },
          s3AccessKeyId: data.s3AccessKeyId || { isSet: false, last4: null },
          s3SecretAccessKey: data.s3SecretAccessKey || { isSet: false, last4: null },
          llmApiKey: data.llmApiKey || { isSet: false, last4: null },
        });
        setFormData((prev) => ({
          ...prev,
          githubToken: '',
          s3AccessKeyId: '',
          s3SecretAccessKey: '',
          llmApiKey: '',
        }));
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

  const removeSecret = async (field: SecretFieldKey) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await apiFetch('/api/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ [field]: null }),
      });
      setSecretStatus((prev) => ({
        ...prev,
        [field]: { isSet: false, last4: null },
      }));
      setFormData((prev) => ({
        ...prev,
        [field]: '',
      }));
      setSuccessMessage('Key removed successfully.');
    } catch (error: any) {
      console.error('Error removing key:', error);
      setErrorMessage(error.message || 'Error removing key');
    }
  };

  return {
    formData,
    secretStatus,
    modelUsage,
    updateField,
    saveSettings,
    removeSecret,
    isSaving,
    saveSuccess,
  };
}

