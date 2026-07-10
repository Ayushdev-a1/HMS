import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { generateInvoiceHTML } from './formatters';

export const createInvoicePdf = async (invoice: any, patient: any): Promise<string> => {
  const html = generateInvoiceHTML(invoice, patient);
  const result = await Print.printToFileAsync({ html });
  return result.uri;
};

export const previewInvoicePdf = async (invoice: any, patient: any): Promise<void> => {
  const html = generateInvoiceHTML(invoice, patient);
  await Print.printAsync({ html });
};

export const shareInvoicePdf = async (invoice: any, patient: any): Promise<string | null> => {
  const uri = await createInvoicePdf(invoice, patient);
  if (!(await Sharing.isAvailableAsync())) {
    return null;
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: '.pdf',
  });

  return uri;
};