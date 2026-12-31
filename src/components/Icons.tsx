import { motion } from "motion/react-sync";


interface IconProps {
    src: string;
    size?: string;
    className?: string;
    id?: string;
}

interface ClickableIconProps extends IconProps {
    buttonClassName?: string;
    buttonId?: string;
    action?: () => void;
}

export function Icon({ src, size, className, id }: IconProps) {

    const iconClasses = ["icon"];

    // model scheme for Img classes
    if (className) iconClasses.push(className);
    if (size && size in ["small", "medium", "large"]) iconClasses.push(size);

    const style: {style: React.CSSProperties} = {
        style: {
            width: size,
            height: size
        }
    };

    return <img
        className={iconClasses.join(" ").trim()}
        id={id}
        src={src}
        {...style}    
    />
}

export function ClickableIcon({ src, size, className, id, buttonClassName, buttonId, action }: ClickableIconProps) {
    return (
        <motion.button
            type="button"
            className={buttonClassName}
            id={buttonId}
            onPointerDown={action}

            whileTap={{
                opacity: 0.4,
                scale: 0.9
            }}
            transition={{ease: "easeInOut", duration: 0.1}}
        >
            <Icon src={src} size={size} className={className} id={id} />
        </motion.button>
    )
}