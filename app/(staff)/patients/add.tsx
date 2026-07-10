import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { usePatientStore } from '../../../store/patientStore';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

interface ExtractedPrescriptionData {
  name?: string;
  age?: number;
  gender?: string;
  phone?: string;
  email?: string;
  bloodType?: string;
  allergies: string[];
  conditions: string[];
  medications: string[];
}

interface UploadedReport {
  id: string;
  name: string;
  uri: string;
  mimeType?: string;
  size?: number;
  uploadedAt: string;
  extractionSummary: string;
  extractedData: ExtractedPrescriptionData;
}

function parseListValue(value: string): string[] {
  return value
    .split(/[;,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeGender(gender: string): string {
  const lowered = gender.trim().toLowerCase();
  if (lowered === 'm' || lowered === 'male') {
    return 'Male';
  }
  if (lowered === 'f' || lowered === 'female') {
    return 'Female';
  }
  if (!lowered) {
    return '';
  }
  return gender.trim();
}

function looksLikeReadableText(value: string): boolean {
  if (!value.trim()) {
    return false;
  }

  const nonPrintable = (value.match(/[^\x09\x0A\x0D\x20-\x7E]/g) ?? []).length;
  return nonPrintable / value.length < 0.25;
}

function extractPrescriptionData(inputText: string): ExtractedPrescriptionData {
  const text = inputText.slice(0, 10000);
  const lineMatch = (pattern: RegExp): string | undefined => {
    const match = text.match(pattern);
    return match?.[1]?.trim();
  };

  const name = lineMatch(/(?:patient\s*name|name)\s*[:\-]\s*([^\n]+)/i);
  const ageString = lineMatch(/(?:\bage\b)\s*[:\-]\s*(\d{1,3})/i);
  const gender = lineMatch(/(?:\bgender\b|sex)\s*[:\-]\s*([^\n]+)/i);
  const phone = lineMatch(/(?:phone|mobile|contact)\s*[:\-]\s*([+\d][\d\s\-]{7,})/i);
  const email = lineMatch(/([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i);
  const bloodType = lineMatch(/(?:blood\s*type|blood\s*group)\s*[:\-]\s*([ABO]{1,2}[+-])/i);
  const allergiesLine = lineMatch(/(?:allerg(?:y|ies))\s*[:\-]\s*([^\n]+)/i);
  const conditionsLine =
    lineMatch(/(?:diagnosis|condition|impression)\s*[:\-]\s*([^\n]+)/i) ??
    lineMatch(/(?:history)\s*[:\-]\s*([^\n]+)/i);
  const medicationLine = lineMatch(/(?:rx|medication(?:s)?|medicine(?:s)?)\s*[:\-]\s*([^\n]+)/i);

  return {
    name,
    age: ageString ? Number(ageString) : undefined,
    gender: gender ? normalizeGender(gender) : undefined,
    phone: phone?.replace(/\s+/g, ' '),
    email,
    bloodType,
    allergies: allergiesLine ? parseListValue(allergiesLine) : [],
    conditions: conditionsLine ? parseListValue(conditionsLine) : [],
    medications: medicationLine ? parseListValue(medicationLine) : [],
  };
}

function summarizeExtractedData(data: ExtractedPrescriptionData): string {
  const segments: string[] = [];
  if (data.name) segments.push('name');
  if (typeof data.age === 'number') segments.push('age');
  if (data.gender) segments.push('gender');
  if (data.phone) segments.push('phone');
  if (data.email) segments.push('email');
  if (data.bloodType) segments.push('blood type');
  if (data.allergies.length) segments.push('allergies');
  if (data.conditions.length) segments.push('conditions');
  if (data.medications.length) segments.push('medications');

  if (!segments.length) {
    return 'No structured details extracted.';
  }

  return `Extracted: ${segments.join(', ')}.`;
}

function formatFileSize(size?: number): string {
  if (!size || size <= 0) {
    return 'Unknown size';
  }
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AddPatientScreen() {
  const router = useRouter();
  const patients = usePatientStore((state) => state.patients);
  const addPatient = usePatientStore((state) => state.addPatient);

  const [name, setName] = useState('');
  const [gender, setGender] = useState('Male');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadedReports, setUploadedReports] = useState<UploadedReport[]>([]);

  const nextPatientId = useMemo(() => {
    const maxId = patients.reduce((max: number, patient: { id?: string }) => {
      const numericPart = Number((patient.id ?? '').replace(/\D/g, ''));
      if (Number.isNaN(numericPart)) {
        return max;
      }
      return Math.max(max, numericPart);
    }, 0);

    return `P${String(maxId + 1).padStart(3, '0')}`;
  }, [patients]);

  const savePatient = () => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const newPatient = {
      id: nextPatientId,
      name: name.trim() || 'New Patient',
      age: Number(age || 0),
      gender,
      dob: today,
      bloodType,
      phone: phone.trim(),
      email: email.trim(),
      address: '',
      emergencyContact: '',
      allergies: allergies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      conditions: conditions
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      status: 'active',
      registeredOn: today,
      lastVisit: now.toISOString(),
      avatarColor: '#1A6FBF',
      reports: uploadedReports,
    };

    addPatient(newPatient);
    router.replace(`/(staff)/patients/${newPatient.id}`);
  };

  const applyExtractedData = (data: ExtractedPrescriptionData) => {
    if (data.name) {
      setName(data.name);
    }
    if (typeof data.age === 'number') {
      setAge(String(data.age));
    }
    if (data.gender) {
      setGender(data.gender);
    }
    if (data.phone) {
      setPhone(data.phone);
    }
    if (data.email) {
      setEmail(data.email);
    }
    if (data.bloodType) {
      setBloodType(data.bloodType);
    }
    if (data.allergies.length) {
      setAllergies(data.allergies.join(', '));
    }
    if (data.conditions.length) {
      setConditions(data.conditions.join(', '));
    }
  };

  const addUploadedReport = (
    metadata: Pick<UploadedReport, 'name' | 'uri' | 'mimeType' | 'size'>,
    extractedData: ExtractedPrescriptionData,
    message: string
  ) => {
    const report: UploadedReport = {
      id: `RPT-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
      extractionSummary: message,
      extractedData,
      ...metadata,
    };

    setUploadedReports((current) => [report, ...current]);
  };

  const extractFromText = (text: string): ExtractedPrescriptionData => {
    const parsed = extractPrescriptionData(text);
    applyExtractedData(parsed);
    return parsed;
  };

  const uploadPrescriptionOrReport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: ['text/*', 'image/*', 'application/pdf'],
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      let parsedData: ExtractedPrescriptionData = {
        allergies: [],
        conditions: [],
        medications: [],
      };
      let message = 'File uploaded. Could not extract structured details.';

      try {
        const file = new File(asset.uri);
        const textContent = await file.text();
        if (looksLikeReadableText(textContent)) {
          parsedData = extractFromText(textContent);
          message = summarizeExtractedData(parsedData);
        } else {
          message =
            'File uploaded. Text extraction is limited for scanned images/PDFs.';
        }
      } catch {
        message =
          'File uploaded. Text extraction is limited for this file format.';
      }

      addUploadedReport(
        {
          name: asset.name,
          uri: asset.uri,
          mimeType: asset.mimeType,
          size: asset.size,
        },
        parsedData,
        message
      );
      setUploadMessage(message);
    } catch {
      setUploadMessage('Failed to upload file. Please try again.');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
      <Text style={styles.title}>Add Patient</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Prescription / Report Upload</Text>
        <Text style={styles.helperText}>
          Upload report first. Patient fields below are auto-filled from extracted details.
        </Text>

        <Pressable style={styles.secondaryButton} onPress={uploadPrescriptionOrReport}>
          <Text style={styles.secondaryButtonText}>Upload Prescription/Report</Text>
        </Pressable>

        {uploadMessage ? <Text style={styles.helperText}>{uploadMessage}</Text> : null}

        {uploadedReports.length ? (
          <View style={styles.reportList}>
            {uploadedReports.map((report) => (
              <View key={report.id} style={styles.reportItem}>
                <Text style={styles.reportName}>{report.name}</Text>
                <Text style={styles.reportMeta}>{formatFileSize(report.size)} • {report.mimeType || 'Unknown type'}</Text>
                <Text style={styles.reportMeta}>{report.extractionSummary}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Patient ID</Text>
        <Text style={styles.readonlyValue}>{nextPatientId}</Text>

        <Text style={styles.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Enter full name" placeholderTextColor={Colors.textTertiary} style={styles.input} />

        <Text style={styles.label}>Gender</Text>
        <TextInput value={gender} onChangeText={setGender} placeholder="Male/Female/Other" placeholderTextColor={Colors.textTertiary} style={styles.input} />

        <Text style={styles.label}>Age</Text>
        <TextInput value={age} onChangeText={setAge} keyboardType="numeric" placeholder="Enter age" placeholderTextColor={Colors.textTertiary} style={styles.input} />

        <Text style={styles.label}>Phone</Text>
        <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Enter phone number" placeholderTextColor={Colors.textTertiary} style={styles.input} />

        <Text style={styles.label}>Email</Text>
        <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="Enter email" placeholderTextColor={Colors.textTertiary} style={styles.input} />

        <Text style={styles.label}>Blood Type</Text>
        <TextInput value={bloodType} onChangeText={setBloodType} placeholder="e.g., O+, A-" placeholderTextColor={Colors.textTertiary} style={styles.input} />

        <Text style={styles.label}>Allergies (comma separated)</Text>
        <TextInput value={allergies} onChangeText={setAllergies} placeholder="e.g., Penicillin, Dust" placeholderTextColor={Colors.textTertiary} style={styles.input} />

        <Text style={styles.label}>Conditions (comma separated)</Text>
        <TextInput value={conditions} onChangeText={setConditions} placeholder="e.g., Diabetes, Asthma" placeholderTextColor={Colors.textTertiary} style={styles.input} />
      </View>

      <Pressable style={styles.primaryButton} onPress={savePatient}>
        <Text style={styles.primaryButtonText}>Save Patient</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.base,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.size.xl,
    fontFamily: Typography.fontFamily.bold,
    marginBottom: Spacing.base,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadow.sm,
  },
  label: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
    marginTop: 10,
    marginBottom: 6,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.bold,
    marginBottom: 8,
  },
  helperText: {
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 10,
  },
  readonlyValue: {
    color: Colors.textSecondary,
    fontFamily: Typography.fontFamily.semibold,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
    color: Colors.textPrimary,
  },
  secondaryButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 6,
  },
  secondaryButtonText: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  reportList: {
    marginTop: 6,
    gap: 8,
  },
  reportItem: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 10,
    backgroundColor: Colors.surface,
  },
  reportName: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  reportMeta: {
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily.bold,
  },
});