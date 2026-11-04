import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FormProvider, useForm } from "react-hook-form"
import { DateInput } from "../src/primitives/date-input"
import { DateField } from "../src/components/date-field"

function Controlled({ initial = null, onChange, ...rest }: {
  initial?: string | null
  onChange?: (v: string | null) => void
  min?: string
  max?: string
}) {
  const [value, setValue] = useState<string | null>(initial)
  return (
    <>
      <DateInput
        aria-label="Start"
        value={value}
        onChange={(v) => {
          setValue(v)
          onChange?.(v)
        }}
        {...rest}
      />
      <output data-testid="value">{value ?? "null"}</output>
    </>
  )
}

const input = () => screen.getByRole("textbox", { name: "Start" }) as HTMLInputElement
const valueOut = () => screen.getByTestId("value").textContent

describe("DateInput typed entry", () => {
  it("shows the value in the fixed display format", () => {
    render(<Controlled initial="2026-10-10" />)
    expect(input().value).toBe("10 Oct 2026")
  })

  it("commits typed ISO on blur and reformats", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await user.type(input(), "2026-03-05")
    expect(onChange).not.toHaveBeenCalled()
    await user.tab()
    expect(onChange).toHaveBeenCalledWith("2026-03-05")
    expect(input().value).toBe("05 Mar 2026")
  })

  it("commits typed display format on Enter", async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.type(input(), "31 Dec 2026{Enter}")
    expect(valueOut()).toBe("2026-12-31")
  })

  it("marks invalid text aria-invalid and emits null", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" />)
    await user.clear(input())
    await user.type(input(), "31 Feb 2026")
    await user.tab()
    expect(valueOut()).toBe("null")
    expect(input()).toHaveAttribute("aria-invalid", "true")
    expect(input().value).toBe("31 Feb 2026")
    await user.type(input(), "{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}")
    expect(input()).not.toHaveAttribute("aria-invalid")
  })

  it("rejects typed dates outside min/max", async () => {
    const user = userEvent.setup()
    render(<Controlled min="2026-10-05" max="2026-10-20" />)
    await user.type(input(), "2026-10-04{Enter}")
    expect(valueOut()).toBe("null")
    expect(input()).toHaveAttribute("aria-invalid", "true")
    await user.clear(input())
    await user.type(input(), "2026-10-05{Enter}")
    expect(valueOut()).toBe("2026-10-05")
  })

  it("clearing the text emits null", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" />)
    await user.clear(input())
    await user.tab()
    expect(valueOut()).toBe("null")
    expect(input()).not.toHaveAttribute("aria-invalid")
  })

  it("follows an external value change", () => {
    const { rerender } = render(<DateInput aria-label="Start" value="2026-10-10" />)
    rerender(<DateInput aria-label="Start" value="2026-11-01" />)
    expect((screen.getByLabelText("Start") as HTMLInputElement).value).toBe("01 Nov 2026")
  })

  it("works uncontrolled", async () => {
    const user = userEvent.setup()
    render(<DateInput aria-label="Start" defaultValue="2026-10-10" />)
    await user.clear(screen.getByLabelText("Start"))
    await user.type(screen.getByLabelText("Start"), "2026-10-11{Enter}")
    expect((screen.getByLabelText("Start") as HTMLInputElement).value).toBe("11 Oct 2026")
  })
})

describe("DateInput calendar", () => {
  it("opens from the button, shows the month, Monday first, selected and today", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    const grid = await screen.findByRole("grid", { name: "October 2026" })
    const headers = within(grid).getAllByRole("columnheader").map((h) => h.textContent)
    expect(headers).toEqual(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"])
    const day = within(grid).getByRole("button", { name: "Saturday, 10 October 2026" })
    expect(day.closest("td")).toHaveAttribute("aria-selected", "true")
    expect(day).toHaveFocus()
    expect(day).toHaveAttribute("tabindex", "0")
    expect(within(grid).getByRole("button", { name: "Friday, 9 October 2026" })).toHaveAttribute("tabindex", "-1")
  })

  it("marks today with aria-current", async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    const grid = await screen.findByRole("grid")
    const current = grid.querySelector('[aria-current="date"]')
    expect(current).not.toBeNull()
  })

  it("picks a day with the mouse, closes and returns focus to the input", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    await user.click(await screen.findByRole("button", { name: "Tuesday, 20 October 2026" }))
    expect(valueOut()).toBe("2026-10-20")
    expect(input().value).toBe("20 Oct 2026")
    expect(screen.queryByRole("grid")).not.toBeInTheDocument()
    expect(input()).toHaveFocus()
  })

  it("navigates months with the buttons", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-01-31" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    await screen.findByRole("grid", { name: "January 2026" })
    await user.click(screen.getByRole("button", { name: "Next month" }))
    expect(await screen.findByRole("grid", { name: "February 2026" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Previous month" }))
    await user.click(screen.getByRole("button", { name: "Previous month" }))
    expect(await screen.findByRole("grid", { name: "December 2025" })).toBeInTheDocument()
  })

  it("disables days outside min/max", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" min="2026-10-05" max="2026-10-20" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    const grid = await screen.findByRole("grid")
    expect(within(grid).getByRole("button", { name: "Sunday, 4 October 2026" })).toBeDisabled()
    expect(within(grid).getByRole("button", { name: "Monday, 5 October 2026" })).toBeEnabled()
    expect(within(grid).getByRole("button", { name: "Tuesday, 20 October 2026" })).toBeEnabled()
    expect(within(grid).getByRole("button", { name: "Wednesday, 21 October 2026" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled()
  })

  it("keyboard: arrows, Home/End, PageUp/PageDown, Enter", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    await screen.findByRole("grid")
    const focused = () => document.activeElement?.getAttribute("aria-label")
    await user.keyboard("{ArrowRight}")
    expect(focused()).toBe("Sunday, 11 October 2026")
    await user.keyboard("{ArrowDown}")
    expect(focused()).toBe("Sunday, 18 October 2026")
    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowUp}")
    expect(focused()).toBe("Friday, 9 October 2026")
    await user.keyboard("{Home}")
    expect(focused()).toBe("Monday, 5 October 2026")
    await user.keyboard("{End}")
    expect(focused()).toBe("Sunday, 11 October 2026")
    await user.keyboard("{PageDown}")
    expect(focused()).toBe("Wednesday, 11 November 2026")
    expect(await screen.findByRole("grid", { name: "November 2026" })).toBeInTheDocument()
    await user.keyboard("{PageUp}{PageUp}")
    expect(focused()).toBe("Friday, 11 September 2026")
    await user.keyboard("{Enter}")
    expect(valueOut()).toBe("2026-09-11")
    expect(screen.queryByRole("grid")).not.toBeInTheDocument()
  })

  it("keyboard across a month end does not skip or repeat a day", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-31" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    await screen.findByRole("grid")
    await user.keyboard("{ArrowRight}")
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Sunday, 1 November 2026")
    await user.keyboard("{ArrowLeft}")
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Saturday, 31 October 2026")
  })

  it("keyboard navigation stops at min/max", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-20" min="2026-10-05" max="2026-10-20" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    await screen.findByRole("grid")
    await user.keyboard("{ArrowRight}{ArrowDown}")
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Tuesday, 20 October 2026")
  })

  it("Escape closes the calendar and focuses the input", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" />)
    await user.click(screen.getByRole("button", { name: "Open calendar" }))
    await screen.findByRole("grid")
    await user.keyboard("{Escape}")
    expect(screen.queryByRole("grid")).not.toBeInTheDocument()
    expect(input()).toHaveFocus()
    expect(valueOut()).toBe("2026-10-10")
  })

  it("ArrowDown in the input opens the calendar", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="2026-10-10" />)
    await user.click(input())
    await user.keyboard("{ArrowDown}")
    expect(await screen.findByRole("grid")).toBeInTheDocument()
  })

  it("disabled blocks everything", async () => {
    render(<DateInput aria-label="Start" disabled />)
    expect(screen.getByLabelText("Start")).toBeDisabled()
    expect(screen.getByRole("button", { name: "Open calendar" })).toBeDisabled()
  })
})

describe("variants and tokens", () => {
  it("passes the variant to the input", () => {
    render(<DateInput aria-label="Start" variant="bordered" />)
    expect(screen.getByLabelText("Start")).toHaveAttribute("data-variant", "bordered")
  })
})

function FormHarness({ defaultValue = null, onSubmitValue }: { defaultValue?: string | null; onSubmitValue?: (v: unknown) => void }) {
  const form = useForm<{ when: string | null }>({ defaultValues: { when: defaultValue }, mode: "onChange" })
  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit((v) => onSubmitValue?.(v.when))}>
        <DateField<{ when: string | null }>
          name="when"
          label="When"
          description="Pick a day"
          required
          min="2026-01-01"
        />
        <button type="submit">Save</button>
      </form>
    </FormProvider>
  )
}

describe("DateField", () => {
  it("label gives the accessible name and the description is linked", () => {
    render(<FormHarness />)
    const control = screen.getByRole("textbox", { name: /When/ })
    expect(control).toHaveAttribute("id", "when")
    expect(control).toHaveAttribute("aria-describedby", "when-description")
    expect(control).not.toHaveAttribute("aria-invalid")
  })

  it("writes the ISO value to the form", async () => {
    const user = userEvent.setup()
    const submitted = vi.fn()
    render(<FormHarness onSubmitValue={submitted} />)
    await user.type(screen.getByRole("textbox", { name: /When/ }), "10 Oct 2026")
    await user.click(screen.getByRole("button", { name: "Save" }))
    expect(submitted).toHaveBeenCalledWith("2026-10-10")
  })

  it("exposes aria-invalid and aria-describedby pointing at the error", async () => {
    const user = userEvent.setup()
    function WithRule() {
      const form = useForm<{ when: string | null }>({
        defaultValues: { when: null },
        resolver: () => ({ values: {}, errors: { when: { type: "required", message: "Date is required" } } }),
      })
      return (
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(() => {})}>
            <DateField<{ when: string | null }> name="when" label="When" description="Pick a day" />
            <button type="submit">Save</button>
          </form>
        </FormProvider>
      )
    }
    render(<WithRule />)
    await user.click(screen.getByRole("button", { name: "Save" }))
    const control = screen.getByRole("textbox", { name: "When" })
    expect(control).toHaveAttribute("aria-invalid", "true")
    expect(control).toHaveAttribute("aria-describedby", "when-error")
    expect(document.getElementById("when-error")).toHaveTextContent("Date is required")
  })
})
