import {
    IonBackButton,
    IonBadge,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCol,
    IonContent,
    IonHeader,
    IonIcon,
    IonImg,
    IonItem,
    IonList,
    IonListHeader,
    IonPage,
    IonRefresher,
    IonRefresherContent,
    IonRouterLink,
    IonRow,
    IonSkeletonText,
    IonText,
    IonTitle,
    IonToolbar,
    RefresherEventDetail,
    useIonViewWillEnter,
} from "@ionic/react";
import ExploreContainer from "../../components/ExploreContainer";
import {
    bagHandle,
    bagHandleOutline,
    book,
    bookOutline,
    chevronBackOutline,
    gift,
    giftOutline,
    mailUnread,
    person,
    personOutline,
    play,
    playOutline,
} from "ionicons/icons";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import "./HistoryPointPage.css";
import React, { BaseSyntheticEvent, SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import useStorage from "../../hooks/useStorage";
import { postRequest } from "../../service/axios-api";
import { IUser } from "../home/HomePage";

interface IPointHistories {
    date: string
    shop: string
    purchase_total: number
    point_total: number
}

const HistoryPointPage: React.FC = () => {
    useHideIonTabBar()
    const { StorageAccessToken, StorageUser, StorageUserData, setStorageUserData, StoragePointHistories, StorageHeader, setStorageHeader } = useStorage
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [user, setUser] = useState<IUser>({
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
        is_unread_notification: false
    })
    const [pointHistories, setPointHistories] = useState<Array<IPointHistories | null>>([null])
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
                const res = await postRequest('/user', data)
                const result = res?.data?.result
                setUser({ ...result, member: result?.member || 'Green Member' })
                setStorageUserData({ ...result, member: result?.member || 'Green Member' })
            } catch (err: any) {
                console.log(err, 'check error')
            }
        }
        setIsLoading(false)
    }

    const getPointHistories = async (token: string, uid: number) => {
        if (token != '' && uid != null) {
            try {
                const data = {
                    access_token: token,
                    uid: uid
                }
                const res = await postRequest('/point-histories', data)
                const result = res?.data?.result
                setPointHistories(result.data)
                // setUser({ ...result, member: result?.member || 'Green Member' })
                // setStorageUserData({ ...result, member: result?.member || 'Green Member' })
            } catch (err: any) {
                console.log(err, 'check error')
            }
        }
        setIsLoading(false)
    }

    useIonViewWillEnter(async () => {
        const user = await StorageUserData()
        const storagePointHistories = await StoragePointHistories()

        // const banner = await StorageHomeBanner()
        const token = await StorageAccessToken()
        const uid = await StorageUser()
        const storageHeader = await StorageHeader()


        if (storageHeader) {
            setHeaderSrc(storageHeader);
        }

        if (user === null) {
            setIsLoading(true)
            await getUser(token, uid)
        } else {
            setUser(user)
        }

        if (storagePointHistories === null) {
            setIsLoading(true)
            await getPointHistories(token, uid)
        } else {
            setPointHistories(storagePointHistories)
        }
        getHeaderSrc(token);
    });

    const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
        setIsLoading(true)
        // Any calls to load data go here
        // const token = await AccessToken()
        const token = await StorageAccessToken()
        const uid = await StorageUser()

        await getUser(token, uid)
        await getPointHistories(token, uid)
        event.detail.complete();
        // setTimeout(async () => {
        // }, 2000);
    }


    // function handleRefresh(event: CustomEvent<RefresherEventDetail>) {
    //     // event?.target?.nextSibling?.classList.remove("ion-h-20")
    //     setIsLoading(true)
    //     const token = await StorageAccessToken()
    //     const uid = await StorageUser()
    //     setTimeout(() => {
    //         // Any calls to load data go here
    //         event.detail.complete();
    //         // event?.target?.nextSibling?.classList.add("ion-h-20")
    //     }, 2000);
    // }

    return (
        <IonPage>
            <IonHeader className="ion-header">
                <IonRow class="ion-page-header-lg ion-justify-content-center ion-align-items-start" style={headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : undefined}>
                    <IonRow className="ion-w-full ion-position-relative ion-justify-content-center">
                        <IonBackButton
                            color="light"
                            className="ion-position-absolute ion-margin-horizontal ion-mt-10"
                            text=""
                            style={{ left: "-30px", float: "left" }}
                        />
                        {/* <IonRouterLink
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
                        </IonRouterLink> */}
                        <IonText className="ion-text-uppercase ion-font-bold ion-text-2xl ion-margin-horizontal ion-mt-10 ion-text-light">
                            history point
                        </IonText>
                    </IonRow>
                </IonRow>
                <ProfileCard page="history" user={user} isLoading={isLoading} />
                <IonListHeader className="" lines="full" style={{ background: "white" }}>
                    <span className="ion-margin-horizontal ion-padding-vertical">Transaksi Terakhir</span>
                </IonListHeader>
            </IonHeader>
            <IonContent>
                {/* <h1 className="ion-margin-horizontal">
                    <IonText>Transaksi Terakhir</IonText>
                </h1> */}
                {/* <IonListHeader className="" lines="full">
                    <span className="ion-margin-horizontal ion-padding-vertical">Transaksi Terakhir</span>
                </IonListHeader> */}
                <IonRefresher
                    style={{ zIndex: 999 }}
                    slot="fixed"
                    pullFactor={0.5}
                    pullMin={100}
                    pullMax={200}
                    onIonRefresh={handleRefresh}
                    className="ion-remove-bg"
                >
                    <IonRefresherContent className="ion-remove-bg"></IonRefresherContent>
                </IonRefresher>
                <IonList
                    className="ion-margin-horizontal"
                    mode="ios"
                >
                    {!isLoading ? pointHistories.map((value, index) => {
                        return (
                            <IonItem className="ion-pe-4" key={index}>
                                <IonRow className="ion-padding-vertical ion-justify-content-between ion-align-items-center ion-gap-4 ion-w-full">
                                    <div>
                                        <h1 className="ion-m-none ion-p-none" style={{ lineHeight: "1px" }}>
                                            <IonText className="ion-text-lg ion-font-semibold">Pendapatan Point</IonText>
                                        </h1>
                                        <p className="ion-m-none ion-p-none ion-my-1" style={{ lineHeight: "1px" }}>
                                            <IonText className="ion-text-sm">{value?.shop}</IonText>
                                        </p>
                                        <p className="ion-m-none ion-p-none" style={{ lineHeight: "1px" }}>
                                            <IonText className="ion-text-sm">{value?.date}</IonText>
                                        </p>
                                    </div>
                                    <div>
                                        <h5 className="ion-m-none ion-p-none ion-text-end">
                                            <IonText className="ion-text-lg" color="primary">{value?.point_total} Point</IonText>
                                        </h5>
                                    </div>
                                </IonRow>
                            </IonItem>
                        )
                    }) : (
                        <React.Fragment>
                            <IonSkeletonText animated={true} className="ion-h-20 ion-my-4 ion-w-full ion-rounded-lg"></IonSkeletonText>
                            <IonSkeletonText animated={true} className="ion-h-20 ion-my-4 ion-w-full ion-rounded-lg"></IonSkeletonText>
                            <IonSkeletonText animated={true} className="ion-h-20 ion-my-4 ion-w-full ion-rounded-lg"></IonSkeletonText>
                            <IonSkeletonText animated={true} className="ion-h-20 ion-my-4 ion-w-full ion-rounded-lg"></IonSkeletonText>
                        </React.Fragment>
                    )}

                </IonList>
            </IonContent>
        </IonPage>
    );
};

export default HistoryPointPage;
