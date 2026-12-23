package expo.modules.dailywidget

import android.content.Context
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

data class DailyState(
  val title: String,
  val message: String,
  val status: Status,
  val progress: Int,
  val streak: Int,
) {
  enum class Status { NOT_STARTED, IN_PROGRESS, COMPLETED }

  companion object {
    fun from(json: String?, day: String, empty: DailyState): DailyState {
      val data = json?.let { runCatching { JSONObject(it) }.getOrNull() } ?: return empty

      val labels = data.optJSONObject("labels") ?: return empty
      
      val validUntil = data.optString("streakValidUntil", "")
      val streak = if (day <= validUntil) data.optInt("streak") else 0
      val status = if (data.optString("date") == day ) data.optString("status") else "not_started"
      val title = labels.optString("title")

      return when (status) {
        "completed" -> DailyState(title, labels.optString("completed"), Status.COMPLETED, 100, streak)
        "in_progress" -> DailyState(title, labels.optString("inProgress"), Status.IN_PROGRESS, data.optInt("progress"), streak)
        else -> DailyState(title, labels.optString("notStarted"), Status.NOT_STARTED, 0, streak)
      }
    }

    fun empty(context: Context) = DailyState(
        title = context.getString(R.string.daily_widget_name),
      message = context.getString(R.string.daily_widget_empty),
      status = Status.NOT_STARTED,
      progress = 0,
      streak = 0,
    )

    fun load(context: Context, day: String = dateKey()): DailyState {
      val json = context
        .getSharedPreferences(DailyWidgetModule.PREFS_NAME, Context.MODE_PRIVATE)
        .getString(DailyWidgetModule.DATA_KEY, null)
      return from(json, day, empty(context))
    }
  }
}

fun dateKey(date: Date = Date()): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(date)

fun nextMidnight(): Long = Calendar.getInstance().apply {
  add(Calendar.DAY_OF_YEAR, 1)
  set(Calendar.HOUR_OF_DAY, 0)
  set(Calendar.MINUTE, 0)
  set(Calendar.SECOND, 5)
  set(Calendar.MILLISECOND, 0)
}.timeInMillis