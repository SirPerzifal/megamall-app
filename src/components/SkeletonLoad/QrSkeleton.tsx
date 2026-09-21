import {
    IonItem,
    IonSkeletonText,
} from "@ionic/react";

const QrSkeleton: React.FC = () => {
return (
    <IonItem className="ion-margin-vertical ion-categories-item" lines="none">
        <IonSkeletonText animated={true} className="ion-h-60 ion-w-60 ion-rounded-2xl"></IonSkeletonText>
    </IonItem>
);
};

export default QrSkeleton;