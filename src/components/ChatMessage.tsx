import { useState } from 'react';
import type { Branding } from '../lib/branding';
import type { Message } from '../types';

interface Props {
  message: Message;
  branding: Branding;
}

export default function ChatMessage({ message, branding }: Props) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const showAvatar = message.role === 'model' && branding.chatbot.avatar && !avatarFailed;

  return (
    <div className={`msg msg--${message.role}`}>
      <span className="msg__who">
        {showAvatar && <img className="msg__avatar" src={branding.chatbot.avatar} alt="" onError={() => setAvatarFailed(true)} />}
        {message.role === 'user' ? 'You' : branding.organizationName}
      </span>
      <div className="msg__bubble">{message.text}</div>
    </div>
  );
}
