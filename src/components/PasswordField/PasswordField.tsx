import { IonIcon, IonInput } from "@ionic/react";
import { eyeOffOutline, eyeOutline } from "ionicons/icons";
import { useState } from "react";
import "./PasswordField.css";

type PasswordFieldProps = {
  label: string;
  placeholder?: string;
  value: string;
  name?: string;
  onIonInput: (value: string) => void;
};

/**
 * Password input with a centered eye toggle.
 * Label sits above; input + eye share one flex row (align-items: center).
 * Do not put the eye inside IonInput — Ionic label layout breaks vertical centering.
 */
const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  placeholder = "masukkan kata sandi",
  value,
  name,
  onIonInput,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <label className="password-field__label">{label}</label>
      <div className="password-field__control">
        <IonInput
          className="password-field__input"
          placeholder={placeholder}
          type={visible ? "text" : "password"}
          clearOnEdit={false}
          value={value}
          name={name}
          onIonInput={(e) => onIonInput(e.detail.value ?? "")}
        />
        <button
          type="button"
          className="password-field__toggle"
          aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setVisible((v) => !v);
          }}
        >
          <IonIcon
            icon={visible ? eyeOutline : eyeOffOutline}
            className="password-field__icon"
          />
        </button>
      </div>
    </div>
  );
};

export default PasswordField;
