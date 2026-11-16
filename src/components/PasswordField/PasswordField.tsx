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
    <div className="password-field-wrapper">
      <IonInput
        label={label}
        labelPlacement="floating"
        className="ion-custom-input"
        placeholder={placeholder}
        type={visible ? "text" : "password"}
        clearOnEdit={false}
        value={value}
        name={name}
        onIonInput={(e) => onIonInput(e.detail.value ?? "")}
        style={{ width: "100%", paddingRight: "44px" }}
      />
      <button
        type="button"
        className="password-field-wrapper__toggle"
        aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setVisible((v) => !v);
        }}
      >
        <IonIcon
          icon={visible ? eyeOutline : eyeOffOutline}
          className="password-field-wrapper__icon"
        />
      </button>
    </div>
  );
};

export default PasswordField;
