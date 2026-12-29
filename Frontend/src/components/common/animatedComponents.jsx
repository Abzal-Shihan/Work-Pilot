import { motion, useReducedMotion } from "framer-motion";

// Reusable animation settings
export const fadeUpVariants = {
    hidden: {
        opacity: 0,
        y: 25
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.45,
            ease: "easeOut"
        }
    }
};

// Page entrance animation
export function PageTransition({ children }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
        >
            {children}
        </motion.div>
    );
}

// Scroll reveal animation
export function Reveal({ children, delay = 0, className = "" }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            variants={fadeUpVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.45,
                delay: shouldReduceMotion ? 0 : delay
            }}
        >
            {children}
        </motion.div>
    );
}

// Staggered animation container
export function StaggerContainer({ children, className = "" }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={{
                hidden: {},
                visible: {
                    transition: {
                        staggerChildren: shouldReduceMotion ? 0 : 0.12
                    }
                }
            }}
        >
            {children}
        </motion.div>
    );
}

// Individual staggered item
export function StaggerItem({ children, className = "" }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            variants={
                shouldReduceMotion
                    ? {}
                    : fadeUpVariants
            }
        >
            {children}
        </motion.div>
    );
}

// Hover animation for cards
export function AnimatedCard({ children, className = "" }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            whileHover={
                shouldReduceMotion
                    ? undefined
                    : {
                        y: -5,
                        transition: { duration: 0.2 }
                    }
            }
        >
            {children}
        </motion.div>
    );
}