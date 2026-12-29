import { motion, useReducedMotion } from "framer-motion";

function AnimatedButton({
    children,
    className = "",
    onClick,
    type = "button",
    disabled = false
}) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.button
            type={type}
            className={className}
            onClick={onClick}
            disabled={disabled}
            whileHover={
                !shouldReduceMotion && !disabled
                    ? { scale: 1.02 }
                    : undefined
            }
            whileTap={
                !shouldReduceMotion && !disabled
                    ? { scale: 0.97 }
                    : undefined
            }
            transition={{ duration: 0.18 }}
        >
            {children}
        </motion.button>
    );
}

export default AnimatedButton;