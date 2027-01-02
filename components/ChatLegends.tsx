import LegendsApp from '../abs-legends-react/src/App';
import '../abs-legends-react/src/styles.scoped.css';

/** النسخة الأصلية من abs-legends-react مع ربط بيانات Botrix الحية داخل App. */
export function ChatLegends({ no }: { no?: string } = {}) {
  return <LegendsApp no={no} />;
}

export default ChatLegends;
