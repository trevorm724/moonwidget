import QtQuick
import QtQuick.Controls as QQC2
import org.kde.kirigami as Kirigami
import org.kde.kcmutils as KCM

KCM.SimpleKCM {
    property alias cfg_southernHemisphere: southernRadio.checked

    Kirigami.FormLayout {
        QQC2.RadioButton {
            Kirigami.FormData.label: i18n("Hemisphere")
            text: i18n("Northern")
            checked: !southernRadio.checked
        }
        QQC2.RadioButton {
            id: southernRadio
            text: i18n("Southern")
        }
    }
}