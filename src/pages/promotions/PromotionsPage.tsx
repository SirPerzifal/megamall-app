import {
  IonAvatar,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonLabel,
  IonList,
  IonLoading,
  IonModal,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonRouterLink,
  IonRow,
  IonSearchbar,
  IonSkeletonText,
  IonText,
  IonTitle,
  IonToolbar,
  RefresherEventDetail,
  SearchbarCustomEvent,
  useIonViewWillEnter,
} from "@ionic/react";
import {
  chevronBackOutline,
  chevronDownCircleOutline,
  closeOutline,
  mailUnread,
  optionsOutline,
} from "ionicons/icons";
import { useRef, useState } from "react";
import "./PromotionsPage.css";
import { postRequest } from "../../service/axios-api";
import { fetchActivePromotions } from "../../service/promotions";
import useStorage from "../../hooks/useStorage";
import { filterActivePromotions } from "../../utils/promotionDate";

const DEFAULT_PROMOTION_CATEGORIES = ["Semua", "Fashion", "F&B", "Beauty", "Lifestyle", "Kids"];

const PromotionsPage: React.FC = () => {
  const modal = useRef<HTMLIonModalElement>(null);
  const { StorageAccessToken, setStorageAllPromotions, StorageAllPromotions, StorageHomePromotions, StorageHeader, setStorageHeader, StorageCategories, setStorageCategories } = useStorage
  const [promotions, setPromotions] = useState<Array<object>>([])
  const [isPromotionsLoading, setIsPromotionsLoading] = useState<boolean>(false)
  const [userInput, setUserInput] = useState<string>('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [categories, setCategories] = useState<Array<string>>(DEFAULT_PROMOTION_CATEGORIES)
  const [isSearching, setIsSearching] = useState<boolean>(false)
  const [headerSrc, setHeaderSrc] = useState<string | undefined>('')

  const getCategories = async (token?: string | null) => {
    try {
      const activeToken = token || (await StorageAccessToken());
      if (activeToken) {
        const data = { access_token: activeToken };
        const res = await postRequest('/ecommerce-categories?parent=shop&type=main', data);
        const list = res?.data?.result?.data;
        if (Array.isArray(list) && list.length > 0) {
          setStorageCategories(list);
          const names = list.map((item: any) => item.name).filter(Boolean);
          const formatted = [
            "Semua",
            ...names.filter((n: string) => n.toLowerCase() !== "all" && n.toLowerCase() !== "semua"),
          ];
          setCategories(formatted);
        }
      }
    } catch (err: any) {
      console.log(err);
    }
  };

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

  const applyFilters = (list: Array<any>, category: string, query: string) => {
    const q = query.trim().toLowerCase();
    const cat = category.trim().toLowerCase();
    return list.filter((promo: any) => {
      const shop = String(promo?.shop ?? "").toLowerCase();
      const title = String(promo?.title ?? "").toLowerCase();
      const details = String(promo?.details ?? "").toLowerCase();
      const categoryIds = Array.isArray(promo?.category_ids)
        ? promo.category_ids.map((c: string) => String(c).toLowerCase())
        : [];

      const matchesCategory =
        cat === "all" ||
        cat === "semua" ||
        categoryIds.includes(cat) ||
        shop.includes(cat) ||
        title.includes(cat) ||
        details.includes(cat);

      const matchesQuery =
        !q ||
        shop.includes(q) ||
        title.includes(q) ||
        details.includes(q);

      return matchesCategory && matchesQuery;
    });
  };

  const getPromotions = async (token: string) => {
    try {
      const active = await fetchActivePromotions(token)
      setPromotions(applyFilters(active, categoryFilter, userInput))
      setStorageAllPromotions(active)
    } catch (err: any) {
      console.log(err)
    }
    setIsPromotionsLoading(false)
  }

  useIonViewWillEnter(async () => {
    setCategoryFilter("all");
    setUserInput("");
    const storageHeader = await StorageHeader();
    if (storageHeader) {
      setHeaderSrc(storageHeader);
    }

    const storagePromotions = await StorageAllPromotions()
    const homePromotions = await StorageHomePromotions(false)

    const token = await StorageAccessToken()

    if (storagePromotions && storagePromotions.length > 0) {
      setPromotions(storagePromotions)
    } else if (homePromotions && homePromotions.length > 0) {
      setPromotions(homePromotions)
    } else {
      setIsPromotionsLoading(true)
    }

    const cachedCategories = await StorageCategories();
    if (cachedCategories && Array.isArray(cachedCategories) && cachedCategories.length > 0) {
      const names = cachedCategories.map((item: any) => item.name).filter(Boolean);
      setCategories([
        "Semua",
        ...names.filter((n: string) => n.toLowerCase() !== "all" && n.toLowerCase() !== "semua"),
      ]);
    }

    getHeaderSrc(token);
    getCategories(token);
    await getPromotions(token);
  });

  const handleInputChange = (e: SearchbarCustomEvent) => {
    const { value } = e.detail;
    setIsSearching(true)
    setUserInput(value || '')
  }

  const handleSearching = async () => {
    const storagePromotions = (await StorageAllPromotions()) ?? (await StorageHomePromotions(false)) ?? []
    setPromotions(applyFilters(storagePromotions, categoryFilter, userInput))
    setIsSearching(false)
  }

  const handleCategorySelect = async (cat: string) => {
    const nextCategory = cat.toLowerCase() === "semua" ? "all" : cat;
    setCategoryFilter(nextCategory);
    const storagePromotions = (await StorageAllPromotions()) ?? (await StorageHomePromotions(false)) ?? [];
    setPromotions(applyFilters(storagePromotions, nextCategory, userInput));
    modal.current?.dismiss();
  };

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    setIsPromotionsLoading(true)
    const token = await StorageAccessToken()
    await getPromotions(token)
    event.detail.complete();
  }

  return (
    <IonPage>
      <IonHeader className="ion-header">
        <IonRow
          className="ion-page-header-sm ion-justify-content-center ion-align-items-center ion-position-relative"
          style={headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : undefined}
        >
          <IonBackButton
            color="light"
            defaultHref="/home"
            className="ion-position-absolute"
            style={{
              left: "12px",
              top: "calc(env(safe-area-inset-top, 20px) + 8px)",
              zIndex: 10,
            }}
            text=""
          />
          <h1
            style={{
              margin: 0,
              paddingTop: "calc(env(safe-area-inset-top, 20px) + 8px)",
              lineHeight: 1,
            }}
            className="ion-text-light ion-text-center"
          >
            <IonText className="ion-text-uppercase ion-text-3xl ion-font-semibold">
              promotions
            </IonText>
          </h1>
        </IonRow>
        <IonRow className="ion-bg-light ion-w-full">
          <IonRow className="ion-bg-searchbar ion-w-full ion-margin ion-rounded-xl ion-align-items-center">
            <IonCol size="9.5">
              {/* Undefined give error in log -- To Check */}
              <IonSearchbar
                style={{ paddingRight: 0 }}
                placeholder="Cari..."
                value={userInput}
                showClearButton="never"
                showCancelButton="never"
                onIonChange={(e) => handleInputChange(e)}
              ></IonSearchbar>
            </IonCol>
            <IonCol size="2.5">
              <IonButton
                className="ion-w-full"
                color="none"
                expand="block"
                onClick={() => modal.current?.present()}
              >
                <IonIcon
                  icon={optionsOutline}
                  className="ion-icon ion-w-full"
                  size="large"
                  style={{ color: "#666666" }}
                />
              </IonButton>
            </IonCol>
          </IonRow>
        </IonRow>
      </IonHeader>
      <IonContent>
        <IonRefresher
          style={{ zIndex: 999 }}
          slot="fixed"
          pullFactor={0.5}
          pullMin={100}
          pullMax={200}
          onIonRefresh={handleRefresh}
        >
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>

        <IonModal
          ref={modal}
          initialBreakpoint={0.4}
          breakpoints={[0, 0.4, 0.7]}
          handleBehavior="cycle"
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle className="ion-text-sm ion-font-semibold">Filter Kategori</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => modal.current?.dismiss()}>
                  <IonIcon icon={closeOutline} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonList lines="full">
              {categories.map((value, index) => {
                const isSelected =
                  categoryFilter === value.toLowerCase() ||
                  (value.toLowerCase() === "semua" && categoryFilter === "all");
                return (
                  <IonItem
                    key={index}
                    button
                    onClick={() => handleCategorySelect(value)}
                    color={isSelected ? "light" : undefined}
                  >
                    <IonLabel className={isSelected ? "ion-font-bold" : undefined}>
                      {value.toUpperCase()}
                    </IonLabel>
                  </IonItem>
                );
              })}
            </IonList>
          </IonContent>
        </IonModal>

        <IonList lines="none">
          <IonRow>
            {!isPromotionsLoading ? (
              promotions?.length ? (
                promotions.map((value: any, index: number) => {
                  return (
                    <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" key={index}>
                      <IonRouterLink
                        routerLink={`/home/promotions/${value?.id}`}
                        routerDirection="forward"
                        className=""
                      >
                        <IonRow>
                          <IonCol size="12">
                            <IonImg
                              src={`data:image/jpeg;base64,${value?.main_banner}`}
                              alt={`${value?.shop} Promotions Image`}
                              className="ion-w-full ion-my-2"
                              onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                            />
                          </IonCol>
                          <IonText className="ion-text-sm ion-mx-3 ion-text-start">
                            <p className="ion-m-none ion-font-semibold" style={{ color: "#000" }}>{value?.title}</p>
                            <p className="ion-m-none ion-text-xs ion-mt-1" style={{ color: "#A7A7A7" }}>
                              {value.date}
                            </p>
                          </IonText>
                        </IonRow>
                      </IonRouterLink>
                    </IonCol>
                  )
                })
              ) : (
                <IonCol size="12" className="ion-text-center ion-padding">
                  <IonText className="ion-text-sm" color="medium">
                    Tidak ada promo aktif
                  </IonText>
                </IonCol>
              )
            ) : (
              <>
                <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                  <IonItem
                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                    style={{ display: "block" }}
                  >
                    <IonRow className="ion-w-full">
                      <IonCol size="12">
                        <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                      </IonCol>
                      <IonText className="ion-text-sm ion-mx-3">
                        <p className="ion-m-none ion-font-bold">
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                        </p>
                        <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                        </p>
                      </IonText>
                    </IonRow>
                  </IonItem>
                </IonCol>
                <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                  <IonItem
                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                    style={{ display: "block" }}
                  >
                    <IonRow className="ion-w-full">
                      <IonCol size="12">
                        <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                      </IonCol>
                      <IonText className="ion-text-sm ion-mx-3">
                        <p className="ion-m-none ion-font-bold">
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                        </p>
                        <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                        </p>
                      </IonText>
                    </IonRow>
                  </IonItem>
                </IonCol>
                <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                  <IonItem
                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                    style={{ display: "block" }}
                  >
                    <IonRow className="ion-w-full">
                      <IonCol size="12">
                        <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                      </IonCol>
                      <IonText className="ion-text-sm ion-mx-3">
                        <p className="ion-m-none ion-font-bold">
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                        </p>
                        <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                        </p>
                      </IonText>
                    </IonRow>
                  </IonItem>
                </IonCol>
                <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                  <IonItem
                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                    style={{ display: "block" }}
                  >
                    <IonRow className="ion-w-full">
                      <IonCol size="12">
                        <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                      </IonCol>
                      <IonText className="ion-text-sm ion-mx-3">
                        <p className="ion-m-none ion-font-bold">
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                        </p>
                        <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                          <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                        </p>
                      </IonText>
                    </IonRow>
                  </IonItem>
                </IonCol>

              </>
            )}
          </IonRow>
        </IonList>
        <IonLoading isOpen={isSearching} duration={3000} spinner="circles" onIonLoadingWillPresent={handleSearching} />
      </IonContent>

    </IonPage>
  );
};

export default PromotionsPage;
