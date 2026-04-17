/**
 * Modal — USMonteil Starter
 * Utilise ReactDOM.createPortal vers document.body pour garantir
 * le centrage viewport quelle que soit la position de scroll ou
 * les transformations CSS des ancêtres.
 *
 * Usage :
 *   <Modal title="Créer un joueur" onClose={() => setOpen(false)}>
 *     <form>...</form>
 *   </Modal>
 */

import { useEffect } from 'react'
import ReactDOM from 'react-dom'
import { X } from 'lucide-react'

export default function Modal({ title, onClose, children, maxWidth = 500 }) {
  // Fermeture avec Échap
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  return ReactDOM.createPortal(
    <div
      className="modal-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal" style={{ maxWidth }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem' }}>{title}</h2>
          <button className="modal-close" onClick={onClose} title="Fermer">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}
