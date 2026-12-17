import QtQuick

import "../code/render.mjs" as Render

Canvas {
    id: canvas

    // Phase angle from moon.mjs: 0 = new, 90 = first quarter, 180 = full, 270 = last quarter
    property real angle: 0

    // Moon diameter in moon pixels
    property int resolution: 128

    // Color of "on" pixels. Off pixels aren't drawn, so the desktop shows through.
    property color onColor: "#e8e6dc"

    property bool southern: false
    onSouthernChanged: requestPaint()

    onAngleChanged: requestPaint()
    onResolutionChanged: requestPaint()
    onOnColorChanged: requestPaint()
    onWidthChanged: requestPaint()
    onHeightChanged: requestPaint()

    onPaint: {
        const ctx = getContext("2d");
        ctx.reset();
        ctx.clearRect(0, 0, width, height);

        // If a widget is smaller than 'resolution', render fewer moon pixels
        // rather than squeezing several into one screen pixel
        const size = Math.floor(Math.min(width, height));
        const n = Math.min(resolution, size);
        if (n < 8) {
            return;
        }

        const cell = Math.floor(size / n);
        const offsetX = Math.floor((width - cell * n) / 2);
        const offsetY = Math.floor((height - cell * n) / 2);

        // n*n values, row-major: -1 = outside disc, 0 = off, 1 = on
        const values = Render.renderMoon(n, angle);

        ctx.fillStyle = onColor;

        const last = n * n - 1;

        // Draw each row as runs of consecutive "on" pixels: one fillRect per run
        for (let j = 0; j < n; j++) {
            let runStart = -1;
            for (let i = 0; i <= n; i++) {
                const k = j * n + i;
                const on = i < n && values[southern ? last - k : k] === 1;
                if (on && runStart < 0) {
                    runStart = i;
                } else if (!on && runStart >= 0) {
                    ctx.fillRect(offsetX + runStart * cell, offsetY + j * cell,
                        (i - runStart) * cell, cell);
                    runStart = -1;
                }
            }
        }
    }
}