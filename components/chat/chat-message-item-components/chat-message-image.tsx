interface ImageProps {
    data: string,
    fileName?: string,
    url?: string
};

export const MessageImage = (props: ImageProps) => {

    return (
        <div
            className="w-44 h-44"
        >
            <img style={{
                width: "100%",
                height: "100%",
                objectFit: "fill",
                // opacity: 0,
            }} src={`/api/proxy/files/images/${props.fileName}`} loading="lazy" />
        </div>
    )
}