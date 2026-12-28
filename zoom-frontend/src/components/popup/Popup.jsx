import { useEffect } from "react";
import { FiAlertTriangle, FiHelpCircle } from "react-icons/fi";

const ConfirmationPopup = ({ message, onConfirm, onCancel }) => {
  const isDelete = /want to delete/i.test(message || "");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="popup-container" onClick={onCancel}>
      <div className="popup" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className={`popup-icon${isDelete ? "" : " info"}`}>
          {isDelete ? <FiAlertTriangle /> : <FiHelpCircle />}
        </div>
        <h3>{isDelete ? "Confirm deletion" : "Please confirm"}</h3>
        <p>{message}</p>
        <div className="popup-buttons">
          <button type="button" className="nc-btn nc-btn-ghost" onClick={onCancel} autoFocus>Cancel</button>
          <button
            type="button"
            className={`nc-btn ${isDelete ? "nc-btn-danger" : "nc-btn-primary"}`}
            onClick={onConfirm}
          >
            {isDelete ? "Delete" : "OK"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPopup;
