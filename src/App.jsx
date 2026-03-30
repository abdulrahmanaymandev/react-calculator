import { useReducer } from "react";
import { twMerge } from "tailwind-merge";

const ACTIONS = {
  ADD_DIGIT: "add-digit",
  CHOOSE_OPERATION: "choose-operation",
  CLEAR: "clear",
  PERCENT: "percent",
  TOGGLE_SIGN: "toggle-sign",
  EVALUATE: "evaluate",
};

function reducer(state, { type, payload }) {
  switch (type) {
    case ACTIONS.ADD_DIGIT:
      if (state.overwrite) {
        return {
          ...state,
          currentOperand: payload === "." ? "0." : payload,
          overwrite: false,
        };
      }
      if (payload === "0" && state.currentOperand === "0") return state;
      if (payload === "." && state.currentOperand?.includes(".")) return state;
      if (state.currentOperand === "0" && payload !== ".") {
        return {
          ...state,
          currentOperand: payload === "." ? "0." : payload,
        };
      }
      return {
        ...state,
        currentOperand: `${state.currentOperand || ""}${payload}`,
      };

    case ACTIONS.CHOOSE_OPERATION:
      if (state.currentOperand == null && state.previousOperand == null) {
        return state;
      }

      if (state.currentOperand == null) {
        return {
          ...state,
          operation: payload,
        };
      }

      if (state.previousOperand == null) {
        return {
          ...state,
          operation: payload,
          previousOperand: state.currentOperand,
          currentOperand: null,
        };
      }

      return {
        ...state,
        previousOperand: evaluate(state),
        operation: payload,
        currentOperand: null,
      };

    case ACTIONS.CLEAR:
      return {
        currentOperand: "0",
        previousOperand: null,
        operation: null,
        overwrite: false,
      };

    case ACTIONS.PERCENT:
      if (state.currentOperand == null) return state;
      return {
        ...state,
        currentOperand: (parseFloat(state.currentOperand) / 100).toString(),
        overwrite: true,
      };

    case ACTIONS.TOGGLE_SIGN:
      if (state.currentOperand == null || state.currentOperand === "0")
        return state;
      return {
        ...state,
        currentOperand: (parseFloat(state.currentOperand) * -1).toString(),
      };

    case ACTIONS.EVALUATE:
      if (
        state.operation == null ||
        state.currentOperand == null ||
        state.previousOperand == null
      ) {
        return state;
      }
      return {
        ...state,
        overwrite: true,
        previousOperand: null,
        operation: null,
        currentOperand: evaluate(state),
      };

    default:
      return state;
  }
}

function evaluate({ currentOperand, previousOperand, operation }) {
  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);
  if (isNaN(prev) || isNaN(current)) return "";
  let computation = "";
  switch (operation) {
    case "+":
      computation = prev + current;
      break;
    case "−":
      computation = prev - current;
      break;
    case "×":
      computation = prev * current;
      break;
    case "÷":
      if (current === 0) return "Error";
      computation = prev / current;
      break;
  }

  if (computation === "Error") return computation;
  return (Math.round(computation * 100000000) / 100000000).toString();
}

const INTEGER_FORMATTER = new Intl.NumberFormat("en-us", {
  maximumFractionDigits: 0,
});

function formatOperand(operand) {
  if (operand == null) return "";
  if (operand === "Error") return operand;
  const [integer, decimal] = operand.toString().split(".");
  if (decimal == null) return INTEGER_FORMATTER.format(integer);
  return `${INTEGER_FORMATTER.format(integer)}.${decimal}`;
}

function CalculatorButton({
  children,
  className,
  onClick,
  variant = "default",
  active = false,
}) {
  // Increased text size and height
  const baseStyle =
    "flex items-center justify-center text-[36px] transition-all duration-75 aspect-square w-full rounded-full select-none font-normal active:scale-[0.90] cursor-pointer";

  const variants = {
    default: "bg-[#333333] text-white hover:bg-[#3F3F3F]",
    action: "bg-[#A5A5A5] text-black hover:bg-[#D4D4D2]",
    operator: active
      ? "bg-white text-[#FF9F0A]"
      : "bg-[#FF9F0A] text-white hover:bg-[#F09200]",
    equals: "bg-[#FF9F0A] text-white hover:bg-[#F09200]",
  };

  return (
    <button
      className={twMerge(baseStyle, variants[variant], className)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function App() {
  const [{ currentOperand, previousOperand, operation }, dispatch] = useReducer(
    reducer,
    {
      currentOperand: "0",
      previousOperand: null,
      operation: null,
      overwrite: false,
    },
  );

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans antialiased text-white selection:bg-transparent">
      {/* Increased max-width for a substantially larger calculator */}
      <div className="w-full max-w-[420px] bg-black p-6">
        {/* Display Sector: Fixed height, disabled hidden overflow issue, ensuring saved operation stays visible! */}
        <div className="flex flex-col items-end justify-end min-h-[160px] pb-4 px-2 w-full gap-2">
          {/* Saved Operation Area - explicitly sized block so it takes space and never hides */}
          <div className="text-[#a5a5a5] text-[26px] font-normal tracking-wide text-right min-h-[36px] w-full break-all">
            {previousOperand != null
              ? `${formatOperand(previousOperand)} ${operation}`
              : ""}
          </div>

          {/* Main Output Number */}
          <div
            className={`text-white tracking-tight text-right w-full transition-all duration-200 leading-none break-all ${
              currentOperand?.length > 8 ? "text-[54px]" : "text-[82px]"
            } font-light`}
          >
            {formatOperand(currentOperand) || "0"}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-4">
          <CalculatorButton
            variant="action"
            onClick={() => dispatch({ type: ACTIONS.CLEAR })}
          >
            AC
          </CalculatorButton>
          <CalculatorButton
            variant="action"
            onClick={() => dispatch({ type: ACTIONS.TOGGLE_SIGN })}
          >
            ±
          </CalculatorButton>
          <CalculatorButton
            variant="action"
            onClick={() => dispatch({ type: ACTIONS.PERCENT })}
          >
            %
          </CalculatorButton>
          <CalculatorButton
            variant="operator"
            active={operation === "÷" && currentOperand == null}
            onClick={() =>
              dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: "÷" })
            }
          >
            ÷
          </CalculatorButton>

          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "7" })}
          >
            7
          </CalculatorButton>
          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "8" })}
          >
            8
          </CalculatorButton>
          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "9" })}
          >
            9
          </CalculatorButton>
          <CalculatorButton
            variant="operator"
            active={operation === "×" && currentOperand == null}
            onClick={() =>
              dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: "×" })
            }
          >
            ×
          </CalculatorButton>

          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "4" })}
          >
            4
          </CalculatorButton>
          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "5" })}
          >
            5
          </CalculatorButton>
          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "6" })}
          >
            6
          </CalculatorButton>
          <CalculatorButton
            variant="operator"
            active={operation === "−" && currentOperand == null}
            onClick={() =>
              dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: "−" })
            }
          >
            −
          </CalculatorButton>

          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "1" })}
          >
            1
          </CalculatorButton>
          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "2" })}
          >
            2
          </CalculatorButton>
          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "3" })}
          >
            3
          </CalculatorButton>
          <CalculatorButton
            variant="operator"
            active={operation === "+" && currentOperand == null}
            onClick={() =>
              dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: "+" })
            }
          >
            +
          </CalculatorButton>

          <CalculatorButton
            className="col-span-2 aspect-auto place-items-start pl-[38px] justify-start rounded-full"
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "0" })}
          >
            0
          </CalculatorButton>
          <CalculatorButton
            onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: "." })}
          >
            .
          </CalculatorButton>
          <CalculatorButton
            variant="equals"
            onClick={() => dispatch({ type: ACTIONS.EVALUATE })}
          >
            =
          </CalculatorButton>
        </div>
      </div>
    </div>
  );
}

export default App;
