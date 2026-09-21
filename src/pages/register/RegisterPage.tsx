import {
  IonAlert,
  IonButton,
  IonCheckbox,
  IonContent,
  IonFooter,
  IonGrid,
  IonHeader,
  IonIcon,
  IonImg,
  IonInput,
  IonLoading,
  IonPage,
  IonRouterLink,
  IonRow,
  IonText,
  IonTitle,
  IonToolbar,
  useIonViewDidEnter,
  useIonViewWillEnter,
} from "@ionic/react";
import "./RegisterPage.css";
import { BaseSyntheticEvent, SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { arrowBackCircleOutline, chevronBackOutline } from "ionicons/icons";
import { useHistory } from "react-router";
import useStorage from "../../hooks/useStorage";
import {
  CheckboxChangeEventDetail,
  InputInputEventDetail,
  IonCheckboxCustomEvent,
  IonInputCustomEvent,
} from "@ionic/core";
import { postRequest } from "../../service/axios-api";
import AccessToken from "../../hooks/useAccessToken";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";

interface IPayload {
  access_token: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  is_by_email: boolean;
  is_approved: boolean;
  fcm_token: string;
}

const RegisterPage: React.FC = () => {
  useHideIonTabBar();
  const { StorageAccessToken, setStorageUser } = useStorage;
  const history = useHistory();
  const [payload, setPayload] = useState<IPayload>({
    access_token: "",
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
    is_by_email: false,
    is_approved: false,
    fcm_token: "",
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [fcmToken, setFcmToken] = useState<string>("");

  useIonViewWillEnter(async () => {
    let accessToken = await StorageAccessToken();
    setPayload((prevState) => ({
      ...prevState,
      access_token: accessToken,
    }));

    const res = await FirebaseMessaging.getToken();

    if (res.token) {
      setPayload((prevState) => ({
        ...prevState,
        fcm_token: res.token,
      }));
    } else {
      setPayload((prevState) => ({
        ...prevState,
        fcm_token: "-",
      }));
    }
  });

  // useIonViewDidEnter(async () => {
  //   let accessToken = await StorageAccessToken();
  //   console.log(accessToken);
  //   if (!accessToken) {
  //     accessToken = await AccessToken();
  //   }
  //   setPayload((prevState) => ({
  //     ...prevState,
  //     access_token: accessToken,
  //   }));
  // });

  const handleRegister = async (e: SyntheticEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // const checkPermissions = async () => {
      // };
      // Check Permission
      // const result = await FirebaseMessaging.checkPermissions();
      // return result.receive;

      // Request Permission
      // const result = await FirebaseMessaging.requestPermissions();
      // return result.receive;

      const res = await postRequest("/register", payload);
      if (res.status === 200) {
        setIsSuccess(true);
        setSuccessMessage(res?.data?.result?.message);
      }
      setIsLoading(false);
    } catch (err: any) {
      console.log(err, "check error");
      if (err?.response?.status === 500) {
        setErrorMessage("Internal Server Error");
        setIsError(true);
      } else {
        const errMessage = err?.response?.data?.result?.message || err?.message;
        errMessage != "undefined" && errMessage != ""
          ? setErrorMessage(errMessage)
          : setErrorMessage("Internal Server Error");
        setIsError(true);
      }
      setIsLoading(false);
    }
  };

  const handleChange = (e: IonInputCustomEvent<InputInputEventDetail>) => {
    const { name, value } = e.target;

    setPayload((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleCheckbox = (
    e: IonCheckboxCustomEvent<CheckboxChangeEventDetail<any>>
  ) => {
    const { name, checked } = e.target;

    setPayload((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };

  const handleSuccess = async () => {
    setIsSuccess(false);
    // Check Permission
    // const isNotificationPermission = await FirebaseMessaging.checkPermissions();
    // return result.receive;

    // Request Permission
    // if (!isNotificationPermission) {
    //   const result = await FirebaseMessaging.requestPermissions();
    //   return result.receive;
    // }
    await FirebaseMessaging.requestPermissions();
    history.replace("/login");
    // history.goBack()
    // history.push("/login");
  };

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding-horizontal ion-apps-bg">
        <IonGrid style={{ marginTop: "40px" }}>
          <IonRouterLink
            color="dark"
            routerLink="/login"
            routerDirection="back"
            style={{ float: "left" }}
            className="ion-position-absolute"
          >
            <IonIcon
              aria-hidden="true"
              icon={chevronBackOutline}
              size="large"
            />
          </IonRouterLink>
          <IonRow className="ion-justify-content-center ion-align-items-center">
            <h1 style={{ margin: "0", lineHeight: 1 }}>
              <IonText className="ion-text-uppercase ion-text-4xl ion-font-semibold">
                daftar
              </IonText>
            </h1>
          </IonRow>
          <IonRow className="ion-justify-content-center ion-margin-top ion-margin-bottom">
            <IonText className="ion-text-sm ion-text-center">
              Buat akun untuk menjadi{" "}
              <span className="ion-font-semibold ion-text-uppercase">
                mega mall member
              </span>{" "}
              {""}
              penawaran menarik menantimu
            </IonText>
          </IonRow>
          <IonRow>
            <IonInput
              label="NAMA LENGKAP"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="masukkan nama lengkap"
              onIonInput={(e) => {
                handleChange(e);
              }}
              value={payload.name}
              name="name"
            ></IonInput>
          </IonRow>
          <IonRow>
            <IonInput
              label="EMAIL"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="masukkan email"
              type="email"
              inputMode="email"
              onIonInput={(e) => {
                handleChange(e);
              }}
              value={payload.email}
              name="email"
            ></IonInput>
          </IonRow>
          <IonRow>
            <IonInput
              label="NOMOR PONSEL"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="masukkan nomor ponsel"
              type="number"
              onIonInput={(e) => {
                handleChange(e);
              }}
              value={payload.phone}
              name="phone"
            ></IonInput>
          </IonRow>
          <IonRow>
            <IonInput
              label="KATA SANDI"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="masukkan kata sandi"
              type="password"
              clearOnEdit={false}
              onIonInput={(e) => {
                handleChange(e);
              }}
              value={payload.password}
              name="password"
            ></IonInput>
          </IonRow>
          <IonRow>
            <IonInput
              label="KONFIRMASI KATA SANDI"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="masukkan kata sandi kembali"
              type="password"
              clearOnEdit={false}
              onIonInput={(e) => {
                handleChange(e);
              }}
              value={payload.confirm_password}
              name="confirm_password"
            ></IonInput>
          </IonRow>
          <IonRow className="ion-margin-top">
            <IonText className="ion-text-sm ion-text-uppercase ion-font-bold">
              saya ingin menerima informasi & promosi melalui:
            </IonText>
          </IonRow>

          <IonRow className="ion-margin-top ion-align-items-center">
            <IonCheckbox
              value={payload.is_by_email}
              name="is_by_email"
              onIonChange={(e) => {
                handleCheckbox(e);
              }}
            />
            <IonText className="ion-margin-start">Email</IonText>
          </IonRow>

          {/* <hr style={{border: "1px solid blue"}} /> */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="353"
            height="2"
            viewBox="0 0 353 2"
            fill="none"
          >
            <path d="M0 1H352.5" stroke="#C8C8C8" />
          </svg>

          <IonRow className="ion-margin-top ion-align-items-center ion-nowrap">
            <IonCheckbox
              value={payload.is_approved}
              name="is_approved"
              onIonChange={(e) => {
                handleCheckbox(e);
              }}
            />
            <IonText className="ion-margin-start ion-text-sm ion-font-bold">
              Saya setuju dengan{" "}
              <span className="ion-underline"> syarat dan ketentuan </span>dan{" "}
              <span className="ion-underline">kebijakan privasi</span>
            </IonText>
          </IonRow>

          <IonRow className="ion-justify-content-center ion-mt-10">
            <IonButton
              onClick={handleRegister}
              className="ion-margin-top ion-register-button ion-font-bold"
              type="button"
              size="default"
            >
              <IonText className="ion-text-uppercase">kirim</IonText>
            </IonButton>
          </IonRow>
        </IonGrid>
      </IonContent>
      <IonAlert
        isOpen={isError}
        header={errorMessage}
        buttons={["OK"]}
        onDidDismiss={() => setIsError(false)}
      ></IonAlert>
      <IonAlert
        isOpen={isSuccess}
        header={successMessage}
        buttons={["OK"]}
        onDidDismiss={handleSuccess}
      ></IonAlert>
      <IonLoading
        isOpen={isLoading}
        message="Loading..."
        duration={3000}
        spinner="circles"
      />
    </IonPage>
  );
};

export default RegisterPage;
