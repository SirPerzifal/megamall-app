import {
    IonAlert,
    IonBackButton,
    IonButton,
    IonCol,
    IonContent,
    IonHeader,
    IonIcon,
    IonImg,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonLoading,
    IonPage,
    IonRow,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonSkeletonText,
    IonText,
    IonThumbnail,
    IonTitle,
    IonToolbar,
    SelectChangeEventDetail,
    useIonViewWillEnter,
} from "@ionic/react";
import ExploreContainer from "../../components/ExploreContainer";
import { chevronDownOutline, layersOutline, locationSharp, mapOutline, optionsOutline, pinOutline } from "ionicons/icons";
import React, { SyntheticEvent, useEffect, useState } from "react";
import "./ProfileInfoPage.css";
import DirectorySkeleton from "../../components/SkeletonLoad/DirectorySkeleton";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { postRequest } from "../../service/axios-api";
import { IUser } from "../home/HomePage";
import { InputInputEventDetail, IonInputCustomEvent } from "@ionic/core";
import useStorage from "../../hooks/useStorage";
import { useHistory } from "react-router";

const ProfileInfoPage: React.FC = () => {
    useHideIonTabBar()
    const { StorageAccessToken, StorageUser, StorageUserData, setStorageUserData, StorageHeader, setStorageHeader } = useStorage
    const [isLoading, setIsLoading] = React.useState<boolean>(false);
    const [isError, setIsError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [isSuccess, setIsSuccess] = useState<boolean>(false);
    const [successMessage, setSuccessMessage] = useState<string>("");
    const [countries, setCountries] = React.useState<Array<Object>>([{}])
    const history = useHistory()
    const [user, setUser] = React.useState<IUser>({
        name: "",
        email: "",
        phone_no: "",
        birth_date: "",
        citizenship: "",
        gender: "",
        address: "",
        religion: "",
        marital_status: "",
        member: "",
        qr_code: "",
        points: null,
        points_validity: "",
        is_unread_notification: false,
        access_token: "",
        uid: "",
        citizenship_id: undefined
    })
    const [headerSrc, setHeaderSrc] = useState<string | undefined>('')

    const getHeaderSrc = async (token?: string | null) => {
        try {
            const activeToken = token || (await StorageAccessToken());
            if (activeToken) {
                const data = {
                    access_token: activeToken
                };
                const res = await postRequest('/main-banner', data);
                const banner = res?.data?.result?.banner;
                if (banner) {
                    setHeaderSrc(banner);
                    setStorageHeader(banner);
                }
            }
        } catch (err: any) {
            console.log(err);
        }
    };


    const getUser = async (token: string, uid: number) => {
        if (token != '' && uid != null) {
            try {
                const data = {
                    access_token: token,
                    uid: uid
                }
                const res = await postRequest('/user', user)
                const result = res?.data?.result
                setUser(result)
                if (res) {
                    setStorageUserData({ ...result, member: result?.member || 'Green Member' })
                }
            } catch (err: any) {
                console.log(err, 'check error user call')
            }
        }
    }

    const getCountries = async (token: string) => {
        if (token != '') {
            try {
                const data = {
                    access_token: token,
                }
                const res = await postRequest('/countries', data)
                const result = res?.data?.result
                setCountries(result.countries)
            } catch (err: any) {
                console.log(err, 'check error')
            }
        }
    }

    useIonViewWillEnter(async () => {
        const user = await StorageUserData()

        const token = await StorageAccessToken()
        const storageUid = await StorageUser()
        const storageHeader = await StorageHeader()

        if (storageHeader) {
            setHeaderSrc(storageHeader)
        }
        getHeaderSrc(token)

        if (user === null) {
            setIsLoading(true)
            await getUser(token, storageUid)
        } else {
            setUser(user)
        }

        await getCountries(token)

        let accessToken = await StorageAccessToken();
        let maritalStatus: string
        let gender: string
        let religion: string

        if (user.marital_status === "Belum Menikah") {
            maritalStatus = "belum_menikah"
        } else if (user.marital_status === "Menikah") {
            maritalStatus = "menikah"
        } else {
            maritalStatus = "janda_duda"
        }

        if (user.gender === "Laki - Laki") {
            gender = "laki_laki"
        } else {
            gender = "perempuan"
        }

        if (user.religion !== false) {
            religion = user.religion.toLowerCase()
        } else {
            religion = ''
        }
        
        setUser((prevState) => ({
            ...prevState,
            access_token: accessToken,
            uid: storageUid,
            marital_status: maritalStatus,
            gender: gender,
            religion: religion
        }));
        if (storageHeader) {
            setHeaderSrc(storageHeader);
        }
        getHeaderSrc(token);

    });

    const handleUpdate = async (e: SyntheticEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await postRequest("/update-profile", user);
            console.log(res, 'check response here')
            if (res.status === 200) {
                // setIsSuccess(true);
                // setSuccessMessage(res?.data?.result?.message);
            }
            setIsLoading(false);
            setIsSuccess(true);
            setSuccessMessage("Success")
        } catch (err: any) {
            console.log(err, "check error");
            setIsError(true)
            setErrorMessage(err?.response?.data?.result?.message || err?.message || "Internal Server Error")
            setIsLoading(false);
        }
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
        // history.replace("/login");
        history.goBack()
        // history.push("/login");
    };

    const handleChange = (e: IonInputCustomEvent<InputInputEventDetail>) => {
        const { name, value } = e.target;

        setUser((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const handleSelectionChange = async (e: any) => {
        const name = e.target.name
        const { value } = e.detail;
        console.log(name, value)

        setUser((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    }

    return (
        <IonPage>
            <IonHeader className="ion-header">
                <IonRow
                    class="ion-page-header-sm ion-justify-content-center ion-align-items-start"
                    style={{
                        ...(headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : {}),
                        paddingTop: "calc(env(safe-area-inset-top, 20px) + 8px)",
                        position: "relative",
                    }}
                >
                    <IonBackButton
                        color="light"
                        defaultHref="/profile"
                        className="ion-position-absolute"
                        text=""
                        style={{
                            left: "8px",
                            top: "calc(env(safe-area-inset-top, 20px) + 4px)",
                            zIndex: 10,
                        }}
                    />

                    <h1
                        className="ion-text-3xl ion-text-uppercase ion-font-semibold ion-text-light ion-m-0"
                    >
                        <IonText>My Profile</IonText>
                    </h1>
                </IonRow>
            </IonHeader>
            <IonContent className="ion-apps-bg ion-padding-horizontal">
                <IonRow>
                    <IonInput
                        label="NAMA LENGKAP"
                        className="ion-custom-input ion-margin-top"
                        labelPlacement="floating"
                        placeholder="masukkan nama lengkap"
                        type="text"
                        inputmode="text"
                        autocomplete="name"
                        value={user.name}
                        name="name"
                        onIonInput={(e) => {
                            handleChange(e);
                        }}
                    ></IonInput>
                </IonRow>
                <IonRow>
                    <IonInput
                        label="EMAIL"
                        className="ion-custom-input ion-margin-top"
                        labelPlacement="floating"
                        placeholder="masukkan email"
                        type="email"
                        inputmode="email"
                        autocomplete="email"
                        value={user.email}
                        name="email"
                        onIonInput={(e) => {
                            handleChange(e);
                        }}
                    ></IonInput>
                </IonRow>
                <IonRow>
                    <IonInput
                        label="NOMOR PONSEL"
                        className="ion-custom-input ion-margin-top"
                        labelPlacement="floating"
                        placeholder="masukkan nomor ponsel"
                        type="tel"
                        inputmode="tel"
                        autocomplete="tel-local"
                        pattern="[0-9]{3}-[0-9]{4}-[0-9]{4}"
                        value={user.phone_no}
                        name="phone"
                        onIonInput={(e) => {
                            handleChange(e);
                        }}
                    ></IonInput>
                </IonRow>
                <IonRow>
                    <IonInput
                        label="ALAMAT"
                        className="ion-custom-input ion-margin-top"
                        labelPlacement="floating"
                        placeholder="masukkan alamat"
                        autocomplete="street-address"
                        value={user.address}
                        name="address"
                        onIonInput={(e) => {
                            handleChange(e);
                        }}
                    ></IonInput>
                </IonRow>
                <IonRow>
                    <IonInput
                        label="TANGGAL LAHIR"
                        className="ion-custom-input ion-margin-top"
                        labelPlacement="floating"
                        placeholder="masukkan tanggal lahir"
                        type="date"
                        inputMode="numeric"
                        autocomplete="bday"
                        value={user.birth_date}
                        name="birth_date"
                        onIonInput={(e) => {
                            handleChange(e);
                        }}
                    ></IonInput>
                </IonRow>

                <IonRow>
                    <IonSelect aria-label="negara" value={user.citizenship_id} interface="popover" placeholder="masukkan negara" className="ion-w-full ion-rounded-xl ion-custom-input" label="NEGARA" labelPlacement="floating" toggleIcon={chevronDownOutline} onIonChange={handleSelectionChange} name="citizenship_id">
                        {countries && countries.map((value: any, index) => {
                            return (
                                <IonSelectOption key={index} value={value.id}>{value.name}</IonSelectOption>
                            )
                        })}
                    </IonSelect>
                </IonRow>

                <IonRow>
                    <IonSelect aria-label="jenis-kelamin" value={user.gender === 'Laki - Laki' || user.gender === 'laki_laki' ? "laki_laki" : "perempuan"} interface="popover" placeholder="masukkan jenis kelamin" className="ion-w-full ion-rounded-xl ion-custom-input" label="JENIS KELAMIN" labelPlacement="floating" toggleIcon={chevronDownOutline} onIonChange={handleSelectionChange} name="gender">
                        <IonSelectOption value="laki_laki">Laki - Laki</IonSelectOption>
                        <IonSelectOption value="perempuan">Perempuan</IonSelectOption>
                    </IonSelect>
                </IonRow>

                <IonRow>
                    <IonSelect aria-label="agama" value={user?.religion && user.religion.toLowerCase()} interface="popover" placeholder="masukkan agama" className="ion-w-full ion-rounded-xl ion-custom-input" label="AGAMA" labelPlacement="floating" toggleIcon={chevronDownOutline} onIonChange={handleSelectionChange} name="religion">
                        <IonSelectOption value="islam">Islam</IonSelectOption>
                        <IonSelectOption value="protestan">Protestan</IonSelectOption>
                        <IonSelectOption value="katolik">Katolik</IonSelectOption>
                        <IonSelectOption value="hindu">Hindu</IonSelectOption>
                        <IonSelectOption value="buddha">Buddha</IonSelectOption>
                        <IonSelectOption value="konghucu">Konghucu</IonSelectOption>
                    </IonSelect>
                </IonRow>

                <IonRow>
                    <IonSelect aria-label="status-perkawinan" value={user?.marital_status === "Belum Menikah" || user?.marital_status === "belum_menikah" ? "belum_menikah" : user?.marital_status === "Menikah" || user?.marital_status === "menikah" ? "menikah" : "janda_duda"} interface="popover" placeholder="masukkan status perkawinan" className="ion-w-full ion-rounded-xl ion-custom-input" label="STATUS PERKAWINAN" labelPlacement="floating" toggleIcon={chevronDownOutline} onIonChange={handleSelectionChange} name="marital_status">
                        <IonSelectOption value="belum_menikah">Belum Menikah</IonSelectOption>
                        <IonSelectOption value="menikah">Menikah</IonSelectOption>
                        <IonSelectOption value="janda_duda">Janda / Duda</IonSelectOption>
                    </IonSelect>
                </IonRow>

                <IonRow className="ion-justify-content-center ion-margin-bottom">
                    <IonButton
                        className="ion-register-button ion-font-bold ion-margin-bottom"
                        type="button"
                        size="default"
                        onClick={handleUpdate}
                    >
                        <IonText className="ion-text-uppercase">simpan profil</IonText>
                    </IonButton>
                </IonRow>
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
        </IonPage >
    );
};

export default ProfileInfoPage;
