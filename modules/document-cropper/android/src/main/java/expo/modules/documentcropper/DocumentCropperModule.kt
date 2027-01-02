package expo.modules.documentcropper

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.ImageDecoder
import android.graphics.Matrix
import android.graphics.Paint
import android.net.Uri
import android.os.Build
import androidx.annotation.RequiresApi
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID
import kotlin.math.max
import kotlin.math.roundToInt

// 大きすぎる写真で、メモリーが足りなくならないようにする。送る写真（長い辺 2000px）より少し大きくしておく
private const val MAX_LENGTH = 2400
private const val JPEG_QUALITY = 90

class DocumentCropperModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DocumentCropper")

    // 紙が見つからないときは null を返し、アプリは元の写真をそのまま使う
    AsyncFunction("cropAsync") { source: Uri ->
      val path = source.path

      // 写真の向きをそろえて読む ImageDecoder は、Android 9 から使える
      if (path == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
        return@AsyncFunction null
      }

      return@AsyncFunction crop(File(path))?.let { cropped -> save(cropped) }
    }
  }

  @RequiresApi(Build.VERSION_CODES.P)
  private fun crop(source: File): Bitmap? {
    val bitmap = ImageDecoder.decodeBitmap(ImageDecoder.createSource(source)) { decoder, info, _ ->
      // 画素を読むので、GPU の中には置かない
      decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
      val scale = MAX_LENGTH.toDouble() / max(info.size.width, info.size.height)

      if (scale < 1) {
        decoder.setTargetSize((info.size.width * scale).roundToInt(), (info.size.height * scale).roundToInt())
      }
    }
    val pixels = IntArray(bitmap.width * bitmap.height)
    bitmap.getPixels(pixels, 0, bitmap.width, 0, 0, bitmap.width, bitmap.height)

    return DocumentDetector.detect(pixels, bitmap.width, bitmap.height)?.let { corners -> flatten(bitmap, corners) }
  }

  /** 四隅を長方形の角に合わせ、斜めに写った紙をまっすぐにする */
  private fun flatten(bitmap: Bitmap, corners: List<Point>): Bitmap {
    val (topLeft, topRight, bottomRight, bottomLeft) = corners
    val width = max(topLeft.distanceTo(topRight), bottomLeft.distanceTo(bottomRight)).roundToInt()
    val height = max(topLeft.distanceTo(bottomLeft), topRight.distanceTo(bottomRight)).roundToInt()
    val from = corners.flatMap { corner -> listOf(corner.x.toFloat(), corner.y.toFloat()) }.toFloatArray()
    val to = floatArrayOf(
      0f, 0f,
      width.toFloat(), 0f,
      width.toFloat(), height.toFloat(),
      0f, height.toFloat()
    )
    val matrix = Matrix().apply { setPolyToPoly(from, 0, to, 0, 4) }
    val flattened = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    Canvas(flattened).drawBitmap(bitmap, matrix, Paint(Paint.FILTER_BITMAP_FLAG))

    return flattened
  }

  private fun save(bitmap: Bitmap): String {
    val directory = File(appContext.cacheDirectory, "DocumentCropper").apply { mkdirs() }
    val file = File(directory, "${UUID.randomUUID()}.jpg")
    file.outputStream().use { stream -> bitmap.compress(Bitmap.CompressFormat.JPEG, JPEG_QUALITY, stream) }

    return Uri.fromFile(file).toString()
  }
}
