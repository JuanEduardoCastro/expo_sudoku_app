package expo.modules.dailywidget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.ColorFilter
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.LinearProgressIndicator
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.color.ColorProvider
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle

private val background = ColorProvider(day = Color(0xFFECEEFA), night =
Color(0xFF14142A))
private val accent = ColorProvider(day = Color(0xFF5B6AF0), night =
Color(0xFF818CF8))
private val muted = ColorProvider(day = Color(0xFF66688A), night =
Color(0xFF9A9BB0))
private val text = ColorProvider(day = Color(0xFF14142A), night =
Color(0xFFFFFFFF))
private val track = ColorProvider(day = Color(0xFFD3D6EE), night =
Color(0xFF36365C))

class DailyWidget : GlanceAppWidget() {
  override suspend fun provideGlance(context: Context, id: GlanceId) {
    val state = DailyState.load(context)
    scheduleMidnightUpdate(context)

    provideContent { DailyContent(context, state) }
  }
}

@Composable
private fun DailyContent(context: Context, state: DailyState) {
  val openDaily = Intent(Intent.ACTION_VIEW, Uri.parse("exposudokuapp://Daily"))
      .setPackage(context.packageName)

  Column(
    modifier = GlanceModifier
      .fillMaxSize()
      .appWidgetBackground()
      .background(background)
      .cornerRadius(24.dp)
      .padding(16.dp)
      .clickable(actionStartActivity(openDaily)),
  ) {
    Row(modifier = GlanceModifier.fillMaxWidth()) {
      Text(
        text = state.title,
        maxLines = 2,
        style = TextStyle(color = muted, fontSize = 12.sp, fontWeight = FontWeight.Bold),
        modifier = GlanceModifier.defaultWeight(),
      )
      if (state.streak > 0) {
        Text(
          text = "🔥 ${state.streak}",
          maxLines = 1,
          style = TextStyle(color = text, fontSize = 12.sp, fontWeight = FontWeight.Bold),
        )
      }
    }

    Spacer(modifier = GlanceModifier.defaultWeight())

    when (state.status) {
      DailyState.Status.IN_PROGRESS -> {
        Text(
          text = "${state.progress}%",
          style = TextStyle(color = accent, fontSize = 30.sp, fontWeight = FontWeight.Bold),
        )
        LinearProgressIndicator(
          progress = state.progress / 100f,
          color = accent,
          backgroundColor = track,
          modifier = GlanceModifier.fillMaxWidth().height(4.dp),
        )
      }
      else -> Image(
        provider = ImageProvider(
          if (state.status == DailyState.Status.COMPLETED) R.drawable.ic_daily_done
          else R.drawable.ic_daily_play,
        ),
        contentDescription = null,
        colorFilter = ColorFilter.tint(accent),
        modifier = GlanceModifier.size(40.dp),
      )
    }

    Spacer(modifier = GlanceModifier.height(6.dp))
    Text(
      text = state.message,
      maxLines = 2,
      style = TextStyle(color = text, fontSize = 13.sp, fontWeight = FontWeight.Bold),
    )
  }
}

 class DailyWidgetReceiver : GlanceAppWidgetReceiver() {
  override val glanceAppWidget = DailyWidget()
}

fun requestWidgetUpdate(context: Context) {
  val manager = AppWidgetManager.getInstance(context)
  val ids = manager.getAppWidgetIds(ComponentName(context, DailyWidgetReceiver::class.java))
  if (ids.isEmpty()) return

  context.sendBroadcast(updateIntent(context, ids))
}

private fun updateIntent(context: Context, ids: IntArray) =
  Intent(context, DailyWidgetReceiver::class.java)
    .setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
    .putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)


private fun scheduleMidnightUpdate(context: Context) {
  val manager = AppWidgetManager.getInstance(context)
  val ids = manager.getAppWidgetIds(ComponentName(context, DailyWidgetReceiver::class.java))
  val pendingIntent = PendingIntent.getBroadcast(
    context,
    0,
    updateIntent(context, ids),
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
  )
  context.getSystemService(AlarmManager::class.java)
    .set(AlarmManager.RTC, nextMidnight(), pendingIntent)
}
