import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FormProvider, useForm } from "react-hook-form"
import { TimeInput } from "../src/primitives/time-input"
import { TimeField } from "../src/components/time-field"

function Controlled({ initial = null, minuteStep, onChange }: {
  initial?: string | null
  minuteStep?: number
  onChange?: (v: string | null) => void
}) {
  const [value, setValue] = useState<string | null>(initial)
  return (
    <>
      <TimeInput
        aria-label="At"
        value={value}
        minuteStep={minuteStep}
        onChange={(v) => {
          setValue(v)
          onChange?.(v)
        }}
      />
      <output data-testid="value">{value ?? "null"}</output>
    </>
  )
}

const input = () => screen.getByRole("textbox", { name: "At" }) as HTMLInputElement
const valueOut = () => screen.getByTestId("value").textContent

describe("TimeInput typed entry", () => {
  it("commits HH:mm on blur", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await user.type(input(), "14:30")
    expect(onChange).not.toHaveBeenCalled()
    await user.tab()
    expect(onChange).toHaveBeenCalledWith("14:30")
  })

  it("normalizes H:mm and HHmm on Enter", async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.type(input(), "9:05{Enter}")
    expect(valueOut()).toBe("09:05")
    expect(input().value).toBe("09:05")
    await user.clear(input())
    await user.type(input(), "2359{Enter}")
    expect(valueOut()).toBe("23:59")
  })

  it("is 24 h: rejects 24:00, 12:60 and AM/PM", async () => {
    const user = userEvent.setup()
    for (const bad of ["24:00", "12:60", "9 PM"]) {
      const { unmount } = render(<Controlled initial="08:00" />)
      await user.clear(input())
      await user.type(input(), `${bad}{Enter}`)
      expect(valueOut()).toBe("null")
      expect(input()).toHaveAttribute("aria-invalid", "true")
      unmount()
    }
  })

  it("rejects typed times off the minute step", async () => {
    const user = userEvent.setup()
    render(<Controlled minuteStep={15} />)
    await user.type(input(), "09:10{Enter}")
    expect(valueOut()).toBe("null")
    expect(input()).toHaveAttribute("aria-invalid", "true")
    await user.clear(input())
    await user.type(input(), "09:15{Enter}")
    expect(valueOut()).toBe("09:15")
    expect(input()).not.toHaveAttribute("aria-invalid")
  })

  it("clearing emits null", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="10:00" />)
    await user.clear(input())
    await user.tab()
    expect(valueOut()).toBe("null")
  })
})

describe("TimeInput list", () => {
  it("lists times on the step grid", async () => {
    const user = userEvent.setup()
    render(<Controlled minuteStep={30} />)
    await user.click(screen.getByRole("button", { name: "Open time list" }))
    const list = await screen.findByRole("listbox", { name: "Times" })
    const options = within(list).getAllByRole("option").map((o) => o.textContent)
    expect(options).toHaveLength(48)
    expect(options.slice(0, 3)).toEqual(["00:00", "00:30", "01:00"])
    expect(options.at(-1)).toBe("23:30")
  })

  it("default step is 1 minute", async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.click(screen.getByRole("button", { name: "Open time list" }))
    const list = await screen.findByRole("listbox")
    expect(within(list).getAllByRole("option")).toHaveLength(1440)
  })

  it("focuses the selected option (roving tabindex) and picks with the mouse", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="10:30" minuteStep={15} />)
    await user.click(screen.getByRole("button", { name: "Open time list" }))
    const selected = await screen.findByRole("option", { name: "10:30" })
    expect(selected).toHaveAttribute("aria-selected", "true")
    expect(selected).toHaveFocus()
    expect(selected).toHaveAttribute("tabindex", "0")
    expect(screen.getByRole("option", { name: "10:45" })).toHaveAttribute("tabindex", "-1")
    await user.click(screen.getByRole("option", { name: "10:45" }))
    expect(valueOut()).toBe("10:45")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    expect(input()).toHaveFocus()
  })

  it("keyboard: arrows, Home/End, PageDown, Enter", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="10:00" minuteStep={60} />)
    await user.click(screen.getByRole("button", { name: "Open time list" }))
    await screen.findByRole("listbox")
    const focused = () => document.activeElement?.textContent
    await user.keyboard("{ArrowDown}")
    expect(focused()).toBe("11:00")
    await user.keyboard("{ArrowUp}{ArrowUp}")
    expect(focused()).toBe("09:00")
    await user.keyboard("{PageDown}")
    expect(focused()).toBe("15:00")
    await user.keyboard("{End}")
    expect(focused()).toBe("23:00")
    await user.keyboard("{ArrowDown}")
    expect(focused()).toBe("23:00")
    await user.keyboard("{Home}")
    expect(focused()).toBe("00:00")
    await user.keyboard("{ArrowDown}{Enter}")
    expect(valueOut()).toBe("01:00")
  })

  it("Escape closes without changing the value", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="10:00" />)
    await user.click(screen.getByRole("button", { name: "Open time list" }))
    await screen.findByRole("listbox")
    await user.keyboard("{Escape}")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    expect(input()).toHaveFocus()
    expect(valueOut()).toBe("10:00")
  })

  it("ArrowDown in the input opens the list", async () => {
    const user = userEvent.setup()
    render(<Controlled initial="10:00" minuteStep={60} />)
    await user.click(input())
    await user.keyboard("{ArrowDown}")
    expect(await screen.findByRole("listbox")).toBeInTheDocument()
  })
})

describe("TimeField", () => {
  it("label is the name; error and description are exposed to the control", async () => {
    const user = userEvent.setup()
    function Harness() {
      const form = useForm<{ at: string | null }>({
        defaultValues: { at: null },
        resolver: () => ({ values: {}, errors: { at: { type: "required", message: "Time is required" } } }),
      })
      return (
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(() => {})}>
            <TimeField<{ at: string | null }> name="at" label="At" description="24 h" minuteStep={5} />
            <button type="submit">Save</button>
          </form>
        </FormProvider>
      )
    }
    render(<Harness />)
    const control = screen.getByRole("textbox", { name: "At" })
    expect(control).toHaveAttribute("aria-describedby", "at-description")
    await user.type(control, "07:25{Enter}")
    await user.click(screen.getByRole("button", { name: "Save" }))
    expect(control).toHaveAttribute("aria-invalid", "true")
    expect(control).toHaveAttribute("aria-describedby", "at-error")
    expect(document.getElementById("at-error")).toHaveTextContent("Time is required")
  })
})
