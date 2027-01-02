package expo.modules.documentcropper

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.ln
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

data class Point(val x: Double, val y: Double) {
  fun distanceTo(other: Point) = hypot(x - other.x, y - other.y)
}

/**
 * 写真から紙の四隅を見つける。Google の書類スキャナーには選んだ写真を渡せないので、自分で探す。
 * まっすぐな4辺があり、内側が外側よりくっきり明るいときだけ、紙と見る。
 * 紙が写真からはみ出していることがあるので、1辺までは写真の端を紙の端と見る。
 * 間違えて文字を切り落とすより、切らずに残すほうがよいので、迷うときは null を返す。
 * Android の機能を使わず、値だけで確かめられるようにする
 */
object DocumentDetector {
  // 探すときの長い辺の長さ。小さくすると、紙の中の文字や細かい模様が目立たなくなる
  private const val SEARCH_LENGTH = 320
  // 辺の候補の数と、傾きの範囲（度）
  private const val LINE_COUNT = 8
  private const val MAX_ANGLE = 30
  // 1つの辺で調べる点の数と、そのうち明るさの差があってほしい割合
  private const val SAMPLE_COUNT = 48
  private const val MIN_SUPPORT = 0.7
  // 紙が写真からはみ出している辺は、写真の端を紙の端と見る。確かめられないので点を低くする
  private const val FRAME_SUPPORT = 0.72
  // 紙の端の文字を切らないように、見つけた範囲を少しだけ広げる
  private const val MARGIN = 1.01

  /** 中心からの距離と傾きで表した直線 */
  private class Line(val angle: Double, val distance: Double, val isFrame: Boolean)

  /** 紙の辺。左右の辺は isVertical。内側が右・下にある辺（左と上）は direction が 1、右と下は -1 */
  private class Side(val isVertical: Boolean, val direction: Int)

  private class Plane(val width: Int, val height: Int, val values: DoubleArray) {
    fun at(x: Int, y: Int) = values[y * width + x]

    /** 中心を原点にした位置の値。外側の点は、いちばん近い端の値にする */
    fun atCentered(x: Double, y: Double): Double {
      val column = (x + width / 2.0).coerceIn(0.0, width - 1.0).toInt()
      val row = (y + height / 2.0).coerceIn(0.0, height - 1.0).toInt()

      return at(column, row)
    }
  }

  /** 左上・右上・右下・左下の順に返す */
  fun detect(pixels: IntArray, width: Int, height: Int): List<Point>? {
    val scale = min(1.0, SEARCH_LENGTH.toDouble() / max(width, height))
    // 明るさの対数を使うと、暗い所と明るい所で、同じ基準で比べられる
    val sharp = blur(shrink(pixels, width, height, scale))
    val corners = findCorners(sharp, blur(sharp)) ?: return null
    val center = Point(corners.sumOf { it.x } / 4, corners.sumOf { it.y } / 4)

    return corners.map { corner ->
      val x = center.x + (corner.x - center.x) * MARGIN + sharp.width / 2.0
      val y = center.y + (corner.y - center.y) * MARGIN + sharp.height / 2.0

      Point(
        (x / sharp.width * width).coerceIn(0.0, width.toDouble()),
        (y / sharp.height * height).coerceIn(0.0, height.toDouble())
      )
    }
  }

  private fun shrink(pixels: IntArray, width: Int, height: Int, scale: Double): Plane {
    val newWidth = (width * scale).roundToInt()
    val newHeight = (height * scale).roundToInt()
    val values = DoubleArray(newWidth * newHeight)

    for (row in 0 until newHeight) {
      val top = row * height / newHeight
      val bottom = max(top + 1, (row + 1) * height / newHeight)

      for (column in 0 until newWidth) {
        val left = column * width / newWidth
        val right = max(left + 1, (column + 1) * width / newWidth)
        var sum = 0.0

        for (y in top until bottom) {
          for (x in left until right) {
            val pixel = pixels[y * width + x]
            sum += 0.299 * (pixel shr 16 and 0xff) + 0.587 * (pixel shr 8 and 0xff) + 0.114 * (pixel and 0xff)
          }
        }

        values[row * newWidth + column] = ln(sum / ((bottom - top) * (right - left)) + 8)
      }
    }

    return Plane(newWidth, newHeight, values)
  }

  private fun blur(plane: Plane): Plane {
    val width = plane.width
    val height = plane.height
    val vertical = Plane(width, height, DoubleArray(width * height))
    val result = Plane(width, height, DoubleArray(width * height))

    for (y in 0 until height) {
      for (x in 0 until width) {
        vertical.values[y * width + x] =
          (plane.at(x, max(0, y - 1)) + 2 * plane.at(x, y) + plane.at(x, min(height - 1, y + 1))) / 4
      }
    }

    for (y in 0 until height) {
      for (x in 0 until width) {
        result.values[y * width + x] =
          (vertical.at(max(0, x - 1), y) + 2 * vertical.at(x, y) + vertical.at(min(width - 1, x + 1), y)) / 4
      }
    }

    return result
  }

  private fun findCorners(sharp: Plane, smooth: Plane): List<Point>? {
    val leftSide = Side(true, 1)
    val rightSide = Side(true, -1)
    val topSide = Side(false, 1)
    val bottomSide = Side(false, -1)
    val lefts = findLines(smooth, leftSide)
    val rights = findLines(smooth, rightSide)
    val tops = findLines(smooth, topSide)
    val bottoms = findLines(smooth, bottomSide)
    val halfWidth = smooth.width / 2.0
    val halfHeight = smooth.height / 2.0
    var best: List<Point>? = null
    var bestScore = 0.0

    for (left in lefts) for (right in rights) {
      if (right.distance - left.distance < smooth.width * 0.35) continue

      for (top in tops) for (bottom in bottoms) {
        if (bottom.distance - top.distance < smooth.height * 0.25) continue
        if (listOf(left, right, top, bottom).count { it.isFrame } > 1) continue

        val corners = listOf(cross(left, top), cross(right, top), cross(right, bottom), cross(left, bottom))
        if (corners.any { abs(it.x) > halfWidth + 6 || abs(it.y) > halfHeight + 6 }) continue

        val area = areaOf(corners) / (smooth.width * smooth.height)
        if (area < 0.2) continue

        val (topLeft, topRight, bottomRight, bottomLeft) = corners
        val supports = listOf(
          supportOf(sharp, smooth, left, leftSide, topLeft, bottomLeft),
          supportOf(sharp, smooth, right, rightSide, topRight, bottomRight),
          supportOf(sharp, smooth, top, topSide, topLeft, topRight),
          supportOf(sharp, smooth, bottom, bottomSide, bottomLeft, bottomRight)
        )
        val weakest = supports.min()
        val score = weakest * 0.5 + supports.average() * 0.5 + area * 0.15

        if (weakest >= MIN_SUPPORT && score > bestScore) {
          best = corners
          bestScore = score
        }
      }
    }

    return best
  }

  /** 内側へ向かって明るくなる所を集め、多くの点が並ぶ直線を候補にする（ハフ変換） */
  private fun findLines(plane: Plane, side: Side): List<Line> {
    val halfWidth = plane.width / 2.0
    val halfHeight = plane.height / 2.0
    val offset = hypot(halfWidth, halfHeight).toInt() + 2
    val angles = (-MAX_ANGLE..MAX_ANGLE).map { it * PI / 180 }
    val votes = Array(angles.size) { DoubleArray(offset * 2) }

    for (y in 0 until plane.height) for (x in 0 until plane.width) {
      val dx = if (x in 1 until plane.width - 1) plane.at(x + 1, y) - plane.at(x - 1, y) else 0.0
      val dy = if (y in 1 until plane.height - 1) plane.at(x, y + 1) - plane.at(x, y - 1) else 0.0
      val across = if (side.isVertical) dx else dy
      val along = if (side.isVertical) dy else dx
      if (side.direction * across <= 0.04 || abs(across) <= abs(along) * 1.2) continue

      val weight = min(hypot(dx, dy), 0.3)
      angles.forEachIndexed { index, angle ->
        val distance = if (side.isVertical) {
          (x - halfWidth) * cos(angle) + (y - halfHeight) * sin(angle)
        } else {
          (y - halfHeight) * cos(angle) - (x - halfWidth) * sin(angle)
        }
        votes[index][(distance + offset).toInt()] += weight
      }
    }

    // となりの値と足し、境目にまたがった点も1つの直線として数える
    val totals = votes.map { row ->
      DoubleArray(row.size) { index -> row[index] + row[(index + row.size - 1) % row.size] }
    }
    val lines = mutableListOf<Line>()

    while (lines.size < LINE_COUNT) {
      var bestAngle = 0
      var bestDistance = 0
      for (a in totals.indices) for (d in totals[a].indices) {
        if (totals[a][d] > totals[bestAngle][bestDistance]) {
          bestAngle = a
          bestDistance = d
        }
      }
      if (totals[bestAngle][bestDistance] <= 0) break

      lines.add(Line(angles[bestAngle], (bestDistance - offset).toDouble(), false))
      // 同じ直線を何度も選ばないように、近い候補を消す
      for (a in max(0, bestAngle - 4)..min(totals.lastIndex, bestAngle + 4)) {
        for (d in max(0, bestDistance - 5)..min(totals[a].lastIndex, bestDistance + 5)) totals[a][d] = 0.0
      }
    }

    val frameDistance = (if (side.isVertical) halfWidth else halfHeight) * -side.direction
    lines.add(Line(0.0, frameDistance, true))

    return lines
  }

  private fun cross(vertical: Line, horizontal: Line): Point {
    val determinant = cos(vertical.angle - horizontal.angle)

    return Point(
      (vertical.distance * cos(horizontal.angle) - horizontal.distance * sin(vertical.angle)) / determinant,
      (horizontal.distance * cos(vertical.angle) + vertical.distance * sin(horizontal.angle)) / determinant
    )
  }

  private fun areaOf(corners: List<Point>): Double {
    val sum = corners.indices.sumOf { index ->
      val next = corners[(index + 1) % corners.size]
      corners[index].x * next.y - corners[index].y * next.x
    }

    return abs(sum) / 2
  }

  /** 辺の上の点のうち、内側が外側よりくっきり明るい点の割合 */
  private fun supportOf(sharp: Plane, smooth: Plane, line: Line, side: Side, from: Point, to: Point): Double {
    if (line.isFrame) return FRAME_SUPPORT

    val normalX = (if (side.isVertical) cos(line.angle) else -sin(line.angle)) * side.direction
    val normalY = (if (side.isVertical) sin(line.angle) else cos(line.angle)) * side.direction
    var count = 0

    for (index in 0 until SAMPLE_COUNT) {
      // 角は丸まっていることがあるので、両端は見ない
      val ratio = 0.04 + 0.92 * index / (SAMPLE_COUNT - 1)
      val x = from.x + (to.x - from.x) * ratio
      val y = from.y + (to.y - from.y) * ratio
      val brightness = { plane: Plane, distance: Int -> plane.atCentered(x + normalX * distance, y + normalY * distance) }
      val inside = min(brightness(smooth, 4), brightness(smooth, 6))
      val outside = max(brightness(smooth, -4), brightness(smooth, -6))
      val difference = inside - outside
      // 紙に落ちた影の境目はぼんやりしているので、すぐ近くでも差があるものだけを数える
      val nearDifference = brightness(sharp, 2) - brightness(sharp, -2)

      if (difference > 0.1 && nearDifference > difference * 0.55) count++
    }

    return count.toDouble() / SAMPLE_COUNT
  }
}
