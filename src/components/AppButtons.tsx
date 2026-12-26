import { typography } from "@/lib/theme";
import { Pressable, Text, View } from "react-native";


/**
 * 
 * Standard brown button 
 * "Weiter", "(Plan) erstellen", "(xxxxx) speichern", oder zum beispiel "bestätigen", "fertig"
 *  
 */
type BrownAppButtonProps = {
    title: string;          //obligatory -> has to always have a text
    onPress: () => void;    //obligatory -> will always be a PRESSABLE button
    className?: string;     //optional -> CAN have additional tailwind styles
    textClass?: string;     //optional -> CAN have additional tailwind styles
    disabled?: boolean;     //optional -> verhindert doppeltes speichern 
}

export function BrownAppButton({ title, onPress, className = "", textClass = "", disabled }: BrownAppButtonProps) {
    return (
        <View>
            <Pressable
                onPress={onPress}
                disabled={disabled}
                className={`rounded-full items-center bg-primary ${disabled ? "opacity-50" : "active:bg-primaryPressed"
                    } ${className}`}
            >
                <Text
                    style={typography.button}
                    className={`text-onPrimary ${textClass}`}> {title} </Text>
            </Pressable>
        </View>
    );
}

