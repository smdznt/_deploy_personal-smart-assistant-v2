import { useTranslation } from 'react-i18next';
import PhoneCallInterface from '../components/phone/PhoneCallInterface';

export default function PhoneCall() {
  const { t } = useTranslation();

  return (
    <div className="max-w-6xl mx-auto">
      <PhoneCallInterface />
    </div>
  );
}
