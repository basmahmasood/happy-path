// Change your character and what people call you. Updates Explore's peeking character right away.
import { useEffect, useState } from 'react'
import ModalSheet from '../ui/ModalSheet'
import { AVATARS } from '../data/avatars'
import Buddy from '../crew/Buddy'
import { Button, FILL, LABEL2, TINT, TINT_TEXT } from '../ui/kit'

export default function EditProfileSheet({ open, onClose, name, avatarId, onSave }) {
  const [draftName, setDraftName] = useState(name)
  const [pick, setPick] = useState(avatarId)
  useEffect(() => { if (open) { setDraftName(name === 'Friend' ? '' : name); setPick(avatarId) } }, [open, name, avatarId])

  const save = () => { onSave({ name: draftName.trim() || 'Friend', avatarId: pick }); onClose() }

  return (
    <ModalSheet open={open} onClose={onClose} label="Edit profile"
      footer={<Button onClick={save} style={{ width: '100%' }}>Save</Button>}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '2px 0 14px' }}>
        <button onClick={onClose} style={{ border: 'none', background: 'none', color: TINT_TEXT, fontSize: 17, padding: 0, minWidth: 60, textAlign: 'left', cursor: 'pointer', transform: 'none' }}>Cancel</button>
        <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Edit profile</h2>
        <span style={{ minWidth: 60 }} />
      </div>

      <div style={{ fontSize: 13, fontWeight: 600, color: LABEL2, textTransform: 'uppercase', margin: '0 16px 6px' }}>What should we call you?</div>
      <label style={{ display: 'flex', alignItems: 'center', height: 48, borderRadius: 14, background: 'var(--card)', padding: '0 16px' }}>
        <input value={draftName} onChange={(e) => setDraftName(e.target.value)} type="search" placeholder="Your first name or a nickname"
          aria-label="What should we call you?" autoComplete="off" autoCorrect="off" spellCheck={false} data-1p-ignore data-lpignore="true" name="hp-call-me"
          style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 17, color: 'var(--label)', outline: 'none', minWidth: 0 }} />
      </label>

      <div style={{ fontSize: 13, fontWeight: 600, color: LABEL2, textTransform: 'uppercase', margin: '22px 16px 6px' }}>Your character</div>
      <div role="radiogroup" aria-label="Your character" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, background: 'var(--card)', borderRadius: 22, padding: 12 }}>
        {AVATARS.map((a) => {
          const on = pick === a.id
          return (
            <button key={a.id} role="radio" aria-checked={on} aria-label={a.name} onClick={() => setPick(a.id)} className="hp-press"
              style={{ width: '100%', minWidth: 0, aspectRatio: '1', borderRadius: 18, border: 'none', background: on ? 'rgba(255,77,158,0.12)' : FILL, boxShadow: on ? `inset 0 0 0 2.5px ${TINT}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6, cursor: 'pointer' }}>
              <Buddy id={a.id} size={52} pose={on ? 'wave' : 'idle'} />
            </button>
          )
        })}
      </div>
      <div style={{ fontSize: 13, color: LABEL2, margin: '8px 16px 0' }}>Your character stands on the Explore sheet, walks with you on the map, and shows on walks you host.</div>
    </ModalSheet>
  )
}
