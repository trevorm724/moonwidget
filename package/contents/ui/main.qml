pragma ComponentBehavior: Bound

import QtQuick
import QtQuick.Layouts
import org.kde.plasma.plasmoid
import org.kde.plasma.components as PlasmaComponents
import org.kde.kirigami as Kirigami

import "../code/moon.mjs" as Moon

PlasmoidItem {
    id: root

    property var phase: Moon.getMoonPhase(new Date())

    Timer {
        interval: 10 * 60 * 1000    // 10 minutes, in ms
        running: true
        repeat: true
        onTriggered: root.phase = Moon.getMoonPhase(new Date())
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
        }
        PlasmaComponents.Label {
            Layout.alignment: Qt.AlignHCenter
            text: root.phase.name
        }
        PlasmaComponents.Label {
            Layout.alignment: Qt.AlignHCenter
            text: Math.round(root.phase.illumination * 100) + "% illuminated"
        }
    }
}