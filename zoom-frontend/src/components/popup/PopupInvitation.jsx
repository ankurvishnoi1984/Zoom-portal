import { useEffect } from "react";
import { toast } from "react-toastify";
import { FiCopy } from "react-icons/fi";

const InvitationPopup = ({ message, onConfirm, onCancel }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message)
      .then(() => {
        toast.info('Invitation copied to clipboard')
      })
      .catch((error) => {
        toast.error("Failed to copy invitation to clipboard")
        console.error('Failed to copy invitation to clipboard:', error);
      });
    onConfirm();
  };

  return (
    <div className="popup-container" onClick={onCancel}>
      <div className="popup popup1" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>Meeting Invitation</h3>
        <textarea className="text-style" defaultValue={message} readOnly />
        <div className="popup-buttons">
          <button type="button" className="nc-btn nc-btn-ghost" onClick={onCancel}>Cancel</button>
          <button type="button" className="nc-btn nc-btn-primary" onClick={copyToClipboard}>
            <FiCopy /> Copy Invitation
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvitationPopup;
