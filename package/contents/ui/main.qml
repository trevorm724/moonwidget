pragma ComponentBehavior: Bound

import QtQuick
import QtQuick.Layouts
import org.kde.plasma.plasmoid
import org.kde.plasma.components as PlasmaComponents
import org.kde.plasma.core as PlasmaCore
import org.kde.kirigami as Kirigami

import "../code/moon.mjs" as Moon

PlasmoidItem {
    id: root

    property var phase: Moon.getMoonPhase(new Date())
    readonly property color inkColor: Plasmoid.formFactor === PlasmaCore.Types.Planar
        ? "#e8e6dc" : Kirigami.Theme.textColor

    Timer {
        interval: 10 * 60 * 1000    // 10 minutes, in ms
        running: true
        repeat: true
        onTriggered: root.phase = Moon.getMoonPhase(new Date())
    }

    toolTipMainText: root.phase.name
    toolTipSubText: Math.round(root.phase.illumination * 100) + "% illuminated"

    switchWidth: Kirigami.Units.gridUnit * 6
    switchHeight: Kirigami.Units.gridUnit * 6

    compactRepresentation: MouseArea {
        Layout.minimumWidth: Plasmoid.formFactor === PlasmaCore.Types.Horizontal
            ? height: Kirigami.Units.iconSizes.small
        Layout.minimumHeight: Plasmoid.formFactor === PlasmaCore.Types.Vertical
            ? width: Kirigami.Units.iconSizes.small

        onClicked: root.expanded = !root.expanded

        MoonCanvas {
            anchors.fill: parent
            angle: root.phase.angle
            southern: Plasmoid.configuration.southernHemisphere
            onColor: Kirigami.Theme.textColor
        }
    }

    fullRepresentation: ColumnLayout {
        MoonCanvas {
            Layout.fillWidth: true
            Layout.fillHeight: true
            Layout.minimumWidth: Kirigami.Units.gridUnit * 4
            Layout.minimumHeight: Kirigami.Units.gridUnit * 4
            Layout.preferredWidth: Kirigami.Units.gridUnit * 8
            Layout.preferredHeight: Kirigami.Units.gridUnit * 8

            angle: root.phase.angle
            southern: Plasmoid.configuration.southernHemisphere
        }
        PixelText {
            Layout.alignment: Qt.AlignHCenter
            text: root.phase.name
            onColor: root.inkColor
        }
        PixelText {
            Layout.alignment: Qt.AlignHCenter
            text: Math.round(root.phase.illumination * 100) + "% illuminated"
            onColor: root.inkColor
        }
    }
}