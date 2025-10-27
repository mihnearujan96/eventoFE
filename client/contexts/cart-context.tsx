import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

export type CartItem = {
  id: string;
  name: string;
  category: string;
  vendorId: string;
  vendorName: string;
  price: number;
  quantity: number;
  step: string;
  coverage?: string;
};

export type CartState = {
  items: CartItem[];
  currency: string;
};

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: { id: string } }
  | { type: "UPDATE_ITEM"; payload: { id: string; quantity?: number } }
  | { type: "CLEAR" }
  | { type: "SET_STATE"; payload: CartState }
  | { type: "SET_CURRENCY"; payload: { currency: string } };

type CartContextValue = {
  state: CartState;
  count: number;
  total: number;
  totalsByStep: Record<string, number>;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateItem: (id: string, updates: { quantity?: number }) => void;
  clear: () => void;
  setCurrency: (currency: string) => void;
};

const STORAGE_KEY = "eventflow_cart";

const CartContext = createContext<CartContextValue | null>(null);

const reducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "SET_STATE":
      return action.payload;
    case "ADD_ITEM": {
      const existing = state.items.find(
        (item) => item.id === action.payload.id,
      );
      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item,
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, action.payload],
      };
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload.id),
      };
    case "UPDATE_ITEM":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? {
                ...item,
                quantity:
                  action.payload.quantity !== undefined
                    ? Math.max(1, action.payload.quantity)
                    : item.quantity,
              }
            : item,
        ),
      };
    case "CLEAR":
      return { ...state, items: [] };
    case "SET_CURRENCY":
      return { ...state, currency: action.payload.currency };
    default:
      return state;
  }
};

const initialState: CartState = {
  items: [],
  currency: "USD",
};

type CartProviderProps = {
  children: ReactNode;
};

export const CartProvider = ({ children }: CartProviderProps) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as CartState;
        dispatch({ type: "SET_STATE", payload: parsed });
      }
    } catch (error) {
      console.error("Failed to restore cart", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Failed to persist cart", error);
    }
  }, [state]);

  const derived = useMemo(() => {
    const count = state.items.reduce((sum, item) => sum + item.quantity, 0);
    const total = state.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0,
    );
    const totalsByStep = state.items.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.step] = (acc[item.step] ?? 0) + item.quantity * item.price;
        return acc;
      },
      {},
    );

    return { count, total, totalsByStep };
  }, [state.items]);

  const value: CartContextValue = {
    state,
    count: derived.count,
    total: derived.total,
    totalsByStep: derived.totalsByStep,
    addItem: (item) => dispatch({ type: "ADD_ITEM", payload: item }),
    removeItem: (id) => dispatch({ type: "REMOVE_ITEM", payload: { id } }),
    updateItem: (id, updates) =>
      dispatch({ type: "UPDATE_ITEM", payload: { id, ...updates } }),
    clear: () => dispatch({ type: "CLEAR" }),
    setCurrency: (currency) =>
      dispatch({ type: "SET_CURRENCY", payload: { currency } }),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
