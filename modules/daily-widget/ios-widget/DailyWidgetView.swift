import SwiftUI

struct DailyWidgetView: View {
  @Environment(\.colorScheme) private var colorScheme
  let state: DailyState

  private var isDark: Bool { colorScheme == .dark }
  private var accent: Color { isDark ? Color(hex: 0x818CF8) : Color(hex: 0x5B6AF0) }
  private var muted: Color { isDark ? Color(hex: 0x9A9BB0) : Color(hex: 0x66688A) }

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      HStack(alignment: .top) {
        Text(state.title)
          .font(.caption.weight(.semibold))
          .foregroundColor(muted)
          .lineLimit(2)
        Spacer(minLength: 4)
        if state.streak > 0 {
          Text("🔥 \(state.streak)")
            .font(.caption.bold())
            .lineLimit(1)
            .fixedSize()
        }
      }

      Spacer(minLength: 0)
      statusView

      Text(state.message)
        .font(.footnote.weight(.semibold))
        .lineLimit(2)
        .minimumScaleFactor(0.8)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .accessibilityElement(children: .combine)
  }

  @ViewBuilder
  private var statusView: some View {
    switch state.status {
      case .notStarted:
        icon("play.circle.fill")
      case .completed:
        icon("checkmark.circle.fill")
      case .inProgress:
        Text("\(state.progress)%")
          .font(.system(size: 32, weight: .bold, design: .rounded))
          .foregroundColor(accent)
        ProgressView(value: Double(state.progress), total: 100)
          .tint(accent)
          .accessibilityHidden(true)
    }
  }

  private func icon(_ name: String) -> some View {
    Image(systemName: name)
      .font(.system(size: 38 ))
      .foregroundColor(accent)
      .accessibilityHidden(true)
  }
}

struct WidgetBackground: View {
  @Environment(\.colorScheme) private var colorScheme

  var body: some View {
    colorScheme == .dark ? Color(hex: 0x14142A) : Color(hex: 0xECEEFA)
  }
}

extension Color {
  init(hex: UInt32) {
    self.init(
      red: Double((hex >> 16) & 0xFF) / 255,
      green: Double((hex >> 8) & 0xFF) / 255,
      blue: Double(hex & 0xFF) / 255
    )
  }
}