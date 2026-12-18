import ConfirmationModal from "@/components/shared/ConfirmationModal";
import { fireEvent, render } from "@testing-library/react-native";

const baseProps = {
  visible: true,
  title: "Are you Sure?",
  acceptOnPress: jest.fn(),
  cancelOnPress: jest.fn(),
};

describe("ConfirmationModal", () => {
  it("renders the title", async () => {
    const { getByText } = await render(<ConfirmationModal {...baseProps} />);

    expect(getByText("Are you Sure?")).toBeTruthy();
  });

  it("renders content text when isFinishedModal is false", async () => {
    const { getByText } = await render(
      <ConfirmationModal {...baseProps} content={"This will delete everything."} />,
    );

    expect(getByText("This will delete everything.")).toBeTruthy();
  });

  it("render score, time and errors when isFinishedModal is true", async () => {
    const { getByText } = await render(
      <ConfirmationModal
        {...baseProps}
        isFinishedModal
        finishedData={{
          score: 320,
          timer: 90,
          errors: 1,
          isNewScoreRecord: false,
          isNewTimeRecord: false,
        }}
      />,
    );

    expect(getByText("320")).toBeTruthy();
    expect(getByText("01:30 m")).toBeTruthy();
    expect(getByText("1")).toBeTruthy();
  });

  it("calls acceptOnPress when the accept button is pressed", async () => {
    const mockAccept = jest.fn();
    const { getByText } = await render(
      <ConfirmationModal {...baseProps} acceptText={"Confirm"} acceptOnPress={mockAccept} />,
    );

    await fireEvent.press(getByText("Confirm"));

    expect(mockAccept).toHaveBeenCalledTimes(1);
  });

  it("calls cancelOnPress when the cancel button is pressed", async () => {
    const mockCancel = jest.fn();
    const { getByText } = await render(
      <ConfirmationModal {...baseProps} cancelText={"Cancel"} cancelOnPress={mockCancel} />,
    );

    await fireEvent.press(getByText("Cancel"));

    expect(mockCancel).toHaveBeenCalledTimes(1);
  });

  it("does not render cancel button when isFinishedModal is null", async () => {
    const { queryByText } = await render(<ConfirmationModal {...baseProps} cancelText={null} />);

    expect(queryByText("Cancel")).toBeNull();
  });

  it("hides the record badges when there is no new record", async () => {
    const { queryByText } = await render(
      <ConfirmationModal
        visible
        isFinishedModal
        title="Game complete!"
        acceptText="Continue"
        finishedData={{
          score: 100,
          timer: 90,
          errors: 0,
          isNewScoreRecord: false,
          isNewTimeRecord: false,
        }}
      />,
    );
    expect(queryByText("🏆 Best score!")).toBeNull();
    expect(queryByText("🏆 Best time!")).toBeNull();
  });

  it("shows both record badges when both records are beaten", async () => {
    const { getByText } = await render(
      <ConfirmationModal
        visible
        isFinishedModal
        title="Game complete!"
        acceptText="Continue"
        finishedData={{
          score: 100,
          timer: 90,
          errors: 0,
          isNewScoreRecord: true,
          isNewTimeRecord: true,
        }}
      />,
    );
    expect(getByText("🏆 Best score!")).toBeTruthy();
    expect(getByText("🏆 Best time!")).toBeTruthy();
  });
});
