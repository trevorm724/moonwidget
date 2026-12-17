import QtQuick

// Text rendered as 1-bit pixels: drawn antialiased at 1x, thresholded, then
// redrawn as sold squares `pixelScale` screen pixels wide.
Canvas {
    id: pixelText

    property string text: ""
    property int pixelSize: 11
    property int pixelScale: 1
    property color onColor: "#e8e4dc"
    property int threshold: 128

    readonly property string cssFont: pixelSize + "px monospace"

    // Size of the text at 1x
    TextMetrics {
        id: metrics
        font.family: "monospace"
        font.pixelSize: pixelText.pixelSize
        text: pixelText.text
    }
    readonly property int textWidth: Math.ceil(metrics.advanceWidth) + 2
    readonly property int textHeight: Math.ceil(metrics.height) + 2

    implicitWidth: textWidth * pixelScale
    implicitHeight: textHeight * pixelScale

    onTextChanged: requestPaint()
    onPixelSizeChanged: requestPaint()
    onPixelScaleChanged: requestPaint()
    onOnColorChanged: requestPaint()
    onThresholdChanged: requestPaint()
    onWidthChanged: requestPaint()
    onHeightChanged: requestPaint()

    onPaint: {
        const ctx = getContext("2d");
        ctx.reset();
        ctx.clearRect(0, 0, width, height);

        const w = textWidth;
        const h = textHeight;
        if (w > width || h > height) {
            return;     // not laid out yet
        }

        // Draw the text normally (anitaliased) at 1x in the top-left corner
        ctx.font = cssFont;
        ctx.textBaseline = "top";
        ctx.fillStyle = "black";
        ctx.fillText(text, 1, 1);

        // read back its pixels, then wipe it
        const alpha = ctx.getImageData(0, 0, w, h).data;
        ctx.clearRect(0, 0, width, height);

        // Redraw: every pixel that was at least half coverd becomes a solid
        // square, grouped into horixontal runs like MoonCanvas
        const s = pixelScale;
        const offsetX = Math.floor((width - w * s) / 2);
        const offsetY = Math.floor((height - h * s) / 2);
        ctx.fillStyle = onColor;
        for (let y = 0; y < h; y++) {
            let runStart = -1;
            for (let x = 0; x <= w; x++) {
                const on = x < w && alpha[(y * w + x) * 4 + 3] >= threshold;
                if (on && runStart < 0) {
                    runStart = x;
                } else if (!on && runStart >= 0) {
                    ctx.fillRect(offsetX + runStart * s, offsetY + y * s, (x - runStart) * s, s);
                    runStart = -1;
                }
            }
        }
    }
}