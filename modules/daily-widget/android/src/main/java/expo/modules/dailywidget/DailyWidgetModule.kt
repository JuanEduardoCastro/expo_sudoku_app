package expo.modules.dailywidget

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DailyWidgetModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

    override fun definition() = ModuleDefinition {
      Name("DailyWidget")

      AsyncFunction("setData") { json: String -> 
        context
          .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
          .edit()
          .putString(DATA_KEY, json)
          .apply()
          requestWidgetUpdate(context)
      }
    }
    
    companion object {                       
      const val PREFS_NAME = "daily_widget"
      const val DATA_KEY = "dailyWidgetData"
    }

}
